import "server-only";
import { categories, findVariant, menu } from "@/lib/menu";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";
import {
  asRecord,
  asText,
  requireDay,
  requireId,
  requireInt,
  requireOneOf,
  requireRange,
} from "@/server/input";
import {
  expenseCategories,
  type Expense,
  type FinanceReport,
  type IncomeStatement,
  type MenuCost,
} from "@/types/finance";
import { addDays, daysBetween, lastDayOf, previousPeriod, toDay } from "@/utils/date";

const MAX_AMOUNT = 1_000_000_000;

/* ---------- Modal menu ---------- */

export async function listMenuCosts(): Promise<MenuCost[]> {
  const rows = await database()`
    select distinct on (menu_id, variant_id) menu_id, variant_id, cost
    from menu_costs order by menu_id, variant_id, valid_from desc`;
  const costs = new Map(
    rows.map((row) => [`${row.menu_id}/${row.variant_id}`, row.cost as number]),
  );
  return menu.flatMap((entry) =>
    entry.variants.map((variant) => ({
      menuId: entry.id,
      variantId: variant.id,
      name: variant.name ? `${entry.name} (${variant.name})` : entry.name,
      category: entry.category,
      price: variant.price,
      cost: costs.get(`${entry.id}/${variant.id}`) ?? null,
    })),
  );
}

/**
 * Menyimpan modal yang berubah. Berlaku mulai hari ini, atau untuk semua
 * penjualan jika `rewrite`, misalnya saat angka lama salah ketik.
 */
export async function saveMenuCosts(input: unknown) {
  const body = asRecord(input);
  if (!Array.isArray(body.costs) || body.costs.length < 1 || body.costs.length > 200) {
    throw new RequestError("Belum ada modal yang diubah.");
  }
  const today = toDay(new Date());
  const costs = body.costs.map((raw) => {
    const row = asRecord(raw);
    const menuId = asText(row.menuId, 60);
    const variantId = asText(row.variantId, 60);
    const found = findVariant(menuId, variantId);
    if (!found) throw new RequestError("Menu tidak ditemukan.");
    return {
      menuId,
      variantId,
      cost:
        row.cost === null
          ? null
          : requireInt(row.cost, 1, 10_000_000, `Modal ${found.name}`),
    };
  });
  await database().begin(async (sql) => {
    for (const { menuId, variantId, cost } of costs) {
      if (body.rewrite === true || cost === null) {
        await sql`
          delete from menu_costs where menu_id = ${menuId} and variant_id = ${variantId}`;
      }
      if (cost !== null) {
        await sql`
          insert into menu_costs (menu_id, variant_id, valid_from, cost)
          values (${menuId}, ${variantId}, ${today}, ${cost})
          on conflict (menu_id, variant_id, valid_from) do update set cost = excluded.cost`;
      }
    }
  });
  return listMenuCosts();
}

/* ---------- Biaya operasional ---------- */

const expensesBetween = (from: string, to: string) =>
  database()<Expense[]>`
    select id, day, category, amount, note from expenses
    where day between ${from} and ${to} order by day desc, created_at desc`;

export async function createExpense(input: unknown) {
  const body = asRecord(input);
  const day = requireDay(body.day);
  if (day > toDay(new Date())) throw new RequestError("Tanggal biaya belum terjadi.");
  await database()`
    insert into expenses (day, category, amount, note) values (${day},
      ${requireOneOf(body.category, expenseCategories, "Jenis biaya")},
      ${requireInt(body.amount, 1, MAX_AMOUNT, "Jumlah")}, ${asText(body.note, 120)})`;
  return { ok: true };
}

export async function deleteExpense(id: string) {
  await database()`delete from expenses where id = ${requireId(id)}`;
  return { ok: true };
}

/* ---------- Laba rugi ---------- */

type Sale = {
  day: string;
  menuId: string | null;
  name: string;
  qty: number;
  sales: number;
  cost: number | null;
};

const paid = () => database()`payment is not null and status <> 'batal'`;

const dailyTotals = (from: string, to: string) =>
  database()`
    select day, count(*)::int as transactions, sum(subtotal)::float8 as sales,
      sum(discount)::float8 as discount, sum(total)::float8 as revenue
    from orders where ${paid()} and day between ${from} and ${to} group by day`;

/** Memakai modal yang berlaku pada hari penjualan, atau modal pertama yang dicatat. */
const salesByMenu = (from: string, to: string) =>
  database()<Sale[]>`
    select o.day, item->>'menuId' as "menuId", item->>'name' as name,
      sum((item->>'qty')::int)::int as qty,
      sum((item->>'qty')::int * (item->>'price')::int)::float8 as sales,
      sum((item->>'qty')::int * c.cost)::float8 as cost
    from (select day, items from orders
      where ${paid()} and day between ${from} and ${to}) o
    cross join lateral jsonb_array_elements(o.items) item
    left join lateral (
      select cost from menu_costs m
      where m.menu_id = item->>'menuId' and m.variant_id = item->>'variantId'
      order by (m.valid_from <= o.day) desc,
        case when m.valid_from <= o.day then m.valid_from end desc, m.valid_from
      limit 1) c on true
    group by 1, 2, 3`;

function monthsBetween(from: string, to: string) {
  const months = [];
  for (let day = from; day <= to; day = addDays(lastDayOf(day.slice(0, 7)), 1)) {
    months.push(day.slice(0, 7));
  }
  return months;
}

/**
 * Gaji untuk rentang ini. Bulan yang tidak penuh dihitung sebagian: gaji harian
 * menurut hari hadir, sisanya menurut jumlah hari.
 */
async function getPayroll(from: string, to: string) {
  const months = monthsBetween(from, to);
  const rows = await database()`
    select p.month, p.pay_type, p.days_present, p.base,
      p.bonus - p.late_deduction - p.deduction as adjustment,
      (select count(*)::int from attendance a where a.employee_id = p.employee_id
        and left(a.day, 7) = p.month and a.day between ${from} and ${to}) as present
    from payrolls p where p.month in ${database()(months)}`;
  const total = rows.reduce((sum, row) => {
    const last = lastDayOf(row.month);
    const first = `${row.month}-01`;
    const share =
      daysBetween(from > first ? from : first, to < last ? to : last) /
      daysBetween(first, last);
    const baseShare =
      share < 1 && row.pay_type === "harian"
        ? Math.min(1, row.present / (row.days_present || 1))
        : share;
    return sum + Math.max(0, row.base * baseShare + row.adjustment * share);
  }, 0);
  const calculated = new Set(rows.map((row) => row.month));
  return {
    total: Math.round(total),
    missing: months.filter((month) => !calculated.has(month)),
  };
}

const sum = <T,>(rows: Iterable<T>, pick: (row: T) => number) => {
  let total = 0;
  for (const row of rows) total += pick(row);
  return total;
};

async function getStatement(from: string, to: string) {
  const [days, sales, expenses, payroll] = await Promise.all([
    dailyTotals(from, to),
    salesByMenu(from, to),
    expensesBetween(from, to),
    getPayroll(from, to),
  ]);
  const categoryOf = new Map(menu.map((entry) => [entry.id, entry.category as string]));
  const costs = [...categories, "Menu lama"]
    .map((label) => ({
      label,
      amount: sum(
        sales.filter((row) => (categoryOf.get(row.menuId ?? "") ?? "Menu lama") === label),
        (row) => row.cost ?? 0,
      ),
    }))
    .filter((row) => row.amount > 0);
  const expenseTotals = expenseCategories
    .map((label) => ({
      label,
      amount: sum(
        expenses.filter((row) => row.category === label),
        (row) => row.amount,
      ),
    }))
    .filter((row) => row.amount > 0);

  const revenue = sum(days, (row) => row.revenue);
  const totalCost = sum(costs, (row) => row.amount);
  const grossProfit = revenue - totalCost;
  const totalExpenses = payroll.total + sum(expenseTotals, (row) => row.amount);
  const statement: IncomeStatement = {
    from,
    to,
    transactions: sum(days, (row) => row.transactions),
    grossSales: sum(days, (row) => row.sales),
    discount: sum(days, (row) => row.discount),
    revenue,
    costs,
    totalCost,
    grossProfit,
    payroll: payroll.total,
    expenses: expenseTotals,
    totalExpenses,
    netProfit: grossProfit - totalExpenses,
  };
  return { statement, days, sales, expenses, missingPayroll: payroll.missing };
}

export async function getFinance(
  fromInput: string | null,
  toInput: string | null,
): Promise<FinanceReport> {
  const { from, to, length } = requireRange(fromInput, toInput);
  const before = previousPeriod(from, to);
  const now = await getStatement(from, to);
  const [previous, methods, [team]] = await Promise.all([
    getStatement(before.from, before.to),
    database()<FinanceReport["methods"]>`
      select payment->>'method' as method, count(*)::int as transactions,
        sum(total)::float8 as revenue
      from orders where ${paid()} and day between ${from} and ${to}
      group by 1 order by 3 desc`,
    database()`select min(joined_on) as "firstJoined" from employees`,
  ]);

  const { revenue, grossProfit, totalExpenses } = now.statement;
  const items = new Map<string, FinanceReport["items"][number]>();
  const uncosted = new Map<string, number>();
  for (const row of now.sales) {
    const item = items.get(row.name) ?? { name: row.name, qty: 0, sales: 0, cost: 0 };
    items.set(row.name, {
      name: row.name,
      qty: item.qty + row.qty,
      sales: item.sales + row.sales,
      cost: item.cost === null || row.cost === null ? null : item.cost + row.cost,
    });
    if (row.cost === null) {
      uncosted.set(row.name, (uncosted.get(row.name) ?? 0) + row.sales);
    }
  }
  const costByDay = new Map<string, number>();
  for (const row of now.sales) {
    costByDay.set(row.day, (costByDay.get(row.day) ?? 0) + (row.cost ?? 0));
  }
  const totals = new Map(now.days.map((row) => [row.day, row]));

  return {
    current: now.statement,
    previous: previous.statement,
    breakEven:
      revenue > 0 && grossProfit > 0 && totalExpenses > 0
        ? Math.ceil(totalExpenses / (grossProfit / revenue))
        : null,
    missing: {
      costItems: [...uncosted.keys()].sort(),
      costSales: sum(uncosted.values(), (amount) => amount),
      payrollMonths: now.missingPayroll.filter(
        (month) => team.firstJoined && team.firstJoined <= lastDayOf(month),
      ),
      hasExpenses: now.expenses.length > 0,
    },
    days: Array.from({ length }, (_, index) => {
      const day = addDays(from, index);
      const row = totals.get(day);
      return {
        day,
        transactions: row?.transactions ?? 0,
        revenue: row?.revenue ?? 0,
        cost: costByDay.get(day) ?? 0,
      };
    }),
    items: [...items.values()].sort(
      (a, b) =>
        Number(a.cost === null) - Number(b.cost === null) ||
        b.sales - (b.cost ?? 0) - (a.sales - (a.cost ?? 0)),
    ),
    methods: [...methods],
    expenses: [...now.expenses],
  };
}

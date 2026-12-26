import {
  Document,
  Font,
  Line,
  Page,
  pdf,
  Rect,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import { siteConfig } from "@/lib/site-config";
import type { FinanceReport } from "@/types/finance";
import { formatDateTime, formatDay, formatMonth, formatPeriod } from "@/utils/date";
import { formatPercent, missingNotes, statementLines } from "@/utils/finance";
import { formatRupiah } from "@/utils/format-currency";

const color = {
  brand: "#a30f1a",
  paper: "#f1eee5",
  card: "#fbf9f3",
  ink: "#3a2a28",
  muted: "#6b5a56",
  rose: "#ecc9c6",
  line: "#d9d2c3",
};

function registerFonts() {
  const font = (name: string) => `${window.location.origin}/fonts/${name}.ttf`;
  Font.register({
    family: "Poppins",
    fonts: [
      { src: font("Poppins-Regular") },
      { src: font("Poppins-SemiBold"), fontWeight: 600 },
    ],
  });
  Font.register({ family: "Archivo Black", src: font("ArchivoBlack-Regular") });
  Font.register({ family: "Kaushan Script", src: font("KaushanScript-Regular") });
  // Kata bahasa Indonesia tidak dipenggal dengan aturan bahasa Inggris.
  Font.registerHyphenationCallback((word) => [word]);
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 54,
    paddingHorizontal: 40,
    fontFamily: "Poppins",
    fontSize: 9,
    color: color.ink,
  },
  cover: {
    marginTop: -40,
    marginHorizontal: -40,
    paddingVertical: 26,
    paddingHorizontal: 40,
    backgroundColor: color.brand,
    color: "#ffffff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  heading: {
    fontFamily: "Archivo Black",
    fontSize: 14,
    color: color.brand,
    marginBottom: 8,
  },
  section: { marginTop: 22 },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.75,
    borderBottomColor: color.line,
    paddingVertical: 4.5,
    paddingHorizontal: 6,
  },
  head: { color: color.muted, fontSize: 8, borderBottomColor: color.ink },
  bold: { fontWeight: 600 },
  note: { color: color.muted, fontSize: 8, marginTop: 6 },
});

type Column = { label: string; width: string; align?: "right" };
type Row = { cells: string[]; style?: "detail" | "total" | "result" };

const rowStyle = {
  detail: { color: color.muted },
  total: { fontWeight: 600 },
  result: { fontWeight: 600, color: color.brand, backgroundColor: color.paper },
} as const;

/** Judul kolom diulang di setiap halaman. */
function Table({
  title,
  columns,
  rows,
  note,
}: {
  title: string;
  columns: Column[];
  rows: Row[];
  note?: string;
}) {
  const cells = (values: string[], isDetail = false) =>
    values.map((value, index) => (
      <Text
        key={columns[index].label}
        style={{
          width: columns[index].width,
          textAlign: columns[index].align,
          paddingLeft: isDetail && index === 0 ? 12 : 0,
          paddingRight: index < columns.length - 1 ? 6 : 0,
        }}
      >
        {value}
      </Text>
    ));
  const renderRow = (row: Row, index: number) => (
    <View
      key={index}
      wrap={false}
      style={row.style ? [styles.row, rowStyle[row.style]] : styles.row}
    >
      {cells(row.cells, row.style === "detail")}
    </View>
  );
  return (
    <View style={styles.section}>
      {/* Judul tidak boleh tertinggal sendirian di bawah halaman. */}
      <Text style={styles.heading} minPresenceAhead={70}>
        {title}
      </Text>
      <View fixed style={[styles.row, styles.head]}>
        {cells(columns.map((column) => column.label))}
      </View>
      {rows.slice(0, -2).map(renderRow)}
      {/* Baris terakhir, biasanya total, tidak pindah halaman sendirian. */}
      <View wrap={false}>
        {rows.slice(-2).map(renderRow)}
        {note && <Text style={styles.note}>{note}</Text>}
      </View>
    </View>
  );
}

type Group = { label: string; transactions: number; revenue: number; cost: number };

/** Rentang panjang diringkas per bulan supaya laporan tetap terbaca. */
function groupDays(days: FinanceReport["days"]): Group[] {
  if (days.length <= 62) {
    return days.map(({ day, ...rest }) => ({ label: formatDay(day), ...rest }));
  }
  const months = new Map<string, Group>();
  for (const { day, transactions, revenue, cost } of days) {
    const key = day.slice(0, 7);
    const group = months.get(key) ?? {
      label: formatMonth(key),
      transactions: 0,
      revenue: 0,
      cost: 0,
    };
    group.transactions += transactions;
    group.revenue += revenue;
    group.cost += cost;
    months.set(key, group);
  }
  return [...months.values()];
}

function RevenueChart({ groups }: { groups: Group[] }) {
  const width = 515;
  const height = 110;
  const top = Math.max(...groups.map((group) => group.revenue));
  if (groups.length < 2 || top <= 0) return null;
  const step = width / groups.length;
  const bar = Math.min(26, step * 0.7);
  const best = groups.find((group) => group.revenue === top);
  return (
    <View style={styles.section} wrap={false}>
      <Text style={styles.heading}>Grafik omzet</Text>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {groups.map((group, index) => {
          const size = (group.revenue / top) * (height - 4);
          return (
            <Rect
              key={group.label}
              x={index * step + (step - bar) / 2}
              y={height - 1 - size}
              width={bar}
              height={size}
              fill={color.brand}
            />
          );
        })}
        <Line
          x1={0}
          x2={width}
          y1={height - 0.5}
          y2={height - 0.5}
          stroke={color.ink}
          strokeWidth={0.75}
        />
      </Svg>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 4 }}>
        <Text>{groups[0].label}</Text>
        <Text style={styles.bold}>
          Tertinggi {best?.label}: {formatRupiah(top)}
        </Text>
        <Text>{groups[groups.length - 1].label}</Text>
      </View>
    </View>
  );
}

const right = "right" as const;

function FinanceDocument({ report, printedAt }: { report: FinanceReport; printedAt: string }) {
  const { current, previous } = report;
  const notes = missingNotes(report);
  const groups = groupDays(report.days);
  const period = formatPeriod(current.from, current.to);
  const activeGroups = groups.filter((group) => group.transactions > 0);
  const openDays = report.days.filter((day) => day.transactions > 0).length;
  const itemsSold = report.items.reduce((sum, item) => sum + item.qty, 0);

  const highlights = [
    ["Omzet", formatRupiah(current.revenue), `${current.transactions} transaksi`],
    ["HPP", formatRupiah(current.totalCost), `${formatPercent(current.totalCost, current.revenue)} dari omzet`],
    ["Laba kotor", formatRupiah(current.grossProfit), `Margin ${formatPercent(current.grossProfit, current.revenue)}`],
    ["Laba bersih", formatRupiah(current.netProfit), `Margin ${formatPercent(current.netProfit, current.revenue)}`],
  ];
  const change = (now: number, before: number) =>
    before > 0 ? formatPercent(now - before, before) : "–";
  const analysis: [string, string, string][] = [
    [
      "Rata-rata per transaksi",
      formatRupiah(current.transactions ? current.revenue / current.transactions : 0),
      "Omzet dibagi jumlah transaksi",
    ],
    [
      "Rata-rata omzet per hari buka",
      formatRupiah(openDays ? current.revenue / openDays : 0),
      `${openDays} hari dengan penjualan`,
    ],
    ["Porsi terjual", itemsSold.toLocaleString("id-ID"), "Semua menu"],
    [
      "Rasio HPP",
      formatPercent(current.totalCost, current.revenue),
      "HPP dibagi penjualan bersih",
    ],
    [
      "Rasio gaji",
      formatPercent(current.payroll, current.revenue),
      "Gaji dibagi penjualan bersih",
    ],
    [
      "Rasio biaya operasional",
      formatPercent(current.totalExpenses, current.revenue),
      "Gaji dan biaya lain dibagi penjualan bersih",
    ],
    [
      "Titik impas",
      report.breakEven === null ? "–" : formatRupiah(report.breakEven),
      "Omzet yang dibutuhkan supaya tidak rugi",
    ],
    [
      "Perubahan omzet",
      change(current.revenue, previous.revenue),
      `Dibanding ${formatPeriod(previous.from, previous.to)}`,
    ],
    [
      "Perubahan laba bersih",
      change(current.netProfit, previous.netProfit),
      `Dibanding ${formatPeriod(previous.from, previous.to)}`,
    ],
  ];

  return (
    <Document
      title={`Laporan Keuangan ${siteConfig.name} ${period}`}
      author={siteConfig.name}
      language="id"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.cover}>
          <View>
            <Text style={{ fontFamily: "Kaushan Script", fontSize: 30 }}>Swasana</Text>
            <Text style={{ fontFamily: "Archivo Black", fontSize: 18, marginTop: 6 }}>
              Laporan Keuangan
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 11, fontWeight: 600 }}>{period}</Text>
            <Text style={{ color: color.rose, fontSize: 8 }}>Dicetak {printedAt} WIB</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", marginTop: 20 }}>
          {highlights.map(([label, value, detail], index) => (
            <View
              key={label}
              style={{
                flex: 1,
                paddingLeft: index ? 10 : 0,
                marginLeft: index ? 10 : 0,
                borderLeftWidth: index ? 0.75 : 0,
                borderLeftColor: color.line,
              }}
            >
              <Text style={{ color: color.muted, fontSize: 8 }}>{label}</Text>
              <Text style={{ fontFamily: "Archivo Black", fontSize: 12.5, color: color.brand, marginVertical: 2 }}>
                {value}
              </Text>
              <Text style={{ fontSize: 8 }}>{detail}</Text>
            </View>
          ))}
        </View>

        {notes.length > 0 && (
          <View
            wrap={false}
            style={{ marginTop: 16, padding: 10, borderWidth: 1, borderColor: color.brand, borderRadius: 8 }}
          >
            <Text style={{ fontWeight: 600, color: color.brand }}>
              Data belum lengkap, jadi laba sebenarnya bisa lebih kecil
            </Text>
            {notes.map((note) => (
              <Text key={note}>{note}</Text>
            ))}
          </View>
        )}

        <Table
          title="Laba rugi"
          columns={[
            { label: "Rincian", width: "40%" },
            { label: "Jumlah", width: "20%", align: right },
            { label: "% omzet", width: "14%", align: right },
            { label: "Periode sebelumnya", width: "26%", align: right },
          ]}
          rows={statementLines(report).map((line) => ({
            style: line.kind,
            cells: [
              line.label,
              formatRupiah(line.now),
              formatPercent(Math.abs(line.now), current.revenue),
              formatRupiah(line.before),
            ],
          }))}
          note={`Periode sebelumnya: ${formatPeriod(previous.from, previous.to)}. Tanda minus berarti pengurang atau rugi.`}
        />

        <RevenueChart groups={groups} />

        <Table
          title="Analisis usaha"
          columns={[
            { label: "Ukuran", width: "34%" },
            { label: "Nilai", width: "22%", align: right },
            { label: "Keterangan", width: "44%", align: right },
          ]}
          rows={analysis.map((cells) => ({ cells }))}
        />

        {report.items.length > 0 && (
          <Table
            title="Laba per menu"
            columns={[
              { label: "Menu", width: "34%" },
              { label: "Terjual", width: "10%", align: right },
              { label: "Penjualan", width: "17%", align: right },
              { label: "HPP", width: "15%", align: right },
              { label: "Laba kotor", width: "15%", align: right },
              { label: "Margin", width: "9%", align: right },
            ]}
            rows={report.items.map((item) => ({
              cells: [
                item.name,
                String(item.qty),
                formatRupiah(item.sales),
                item.cost === null ? "Belum diisi" : formatRupiah(item.cost),
                item.cost === null ? "–" : formatRupiah(item.sales - item.cost),
                item.cost === null ? "–" : formatPercent(item.sales - item.cost, item.sales),
              ],
            }))}
            note="Penjualan per menu belum dikurangi diskon. Diurutkan dari laba terbesar."
          />
        )}

        {report.methods.length > 0 && (
          <Table
            title="Cara bayar"
            columns={[
              { label: "Cara bayar", width: "40%" },
              { label: "Transaksi", width: "20%", align: right },
              { label: "Jumlah", width: "25%", align: right },
              { label: "% omzet", width: "15%", align: right },
            ]}
            rows={report.methods.map((row) => ({
              cells: [
                row.method,
                String(row.transactions),
                formatRupiah(row.revenue),
                formatPercent(row.revenue, current.revenue),
              ],
            }))}
          />
        )}

        {report.expenses.length > 0 && (
          <Table
            title="Rincian biaya operasional"
            columns={[
              { label: "Tanggal", width: "20%" },
              { label: "Jenis", width: "24%" },
              { label: "Catatan", width: "36%" },
              { label: "Jumlah", width: "20%", align: right },
            ]}
            rows={report.expenses.map((row) => ({
              cells: [formatDay(row.day), row.category, row.note || "–", formatRupiah(row.amount)],
            }))}
            note="Belum termasuk gaji karyawan."
          />
        )}

        {activeGroups.length > 1 && (
          <Table
            title={report.days.length > 62 ? "Rekap bulanan" : "Rekap harian"}
            columns={[
              { label: "Tanggal", width: "26%" },
              { label: "Transaksi", width: "14%", align: right },
              { label: "Omzet", width: "20%", align: right },
              { label: "HPP", width: "20%", align: right },
              { label: "Laba kotor", width: "20%", align: right },
            ]}
            rows={[
              ...activeGroups.map((group) => ({
                cells: [
                  group.label,
                  String(group.transactions),
                  formatRupiah(group.revenue),
                  formatRupiah(group.cost),
                  formatRupiah(group.revenue - group.cost),
                ],
              })),
              {
                style: "result" as const,
                cells: [
                  "Total",
                  String(current.transactions),
                  formatRupiah(current.revenue),
                  formatRupiah(current.totalCost),
                  formatRupiah(current.grossProfit),
                ],
              },
            ]}
            note="Hari tanpa penjualan tidak ditampilkan."
          />
        )}

        <View style={styles.section} wrap={false}>
          <Text style={styles.heading}>Cara menghitung</Text>
          <Text>Penjualan diambil dari pesanan yang sudah dibayar dan tidak dibatalkan.</Text>
          <Text>HPP adalah modal per porsi yang diisi admin, dikali jumlah terjual.</Text>
          <Text>Gaji untuk bulan yang tidak penuh dihitung sebagian sesuai hari pada periode ini.</Text>
          <Text>Biaya lain masuk penuh pada tanggal dicatat, termasuk sewa bulanan.</Text>
          <Text>Laba bersih belum dikurangi pajak penghasilan dan penyusutan alat.</Text>
        </View>

        <View
          fixed
          style={{
            position: "absolute",
            bottom: 24,
            left: 40,
            right: 40,
            flexDirection: "row",
            justifyContent: "space-between",
            color: color.muted,
            fontSize: 8,
          }}
        >
          <Text>
            {siteConfig.name}, {period}
          </Text>
          <Text render={({ pageNumber, totalPages }) => `Halaman ${pageNumber} dari ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export function createFinancePdf(report: FinanceReport) {
  registerFonts();
  return pdf(
    <FinanceDocument report={report} printedAt={formatDateTime(new Date().toISOString())} />,
  ).toBlob();
}

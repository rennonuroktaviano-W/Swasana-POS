/** Membaca password huruf demi huruf dan menampilkannya sebagai bintang. */
export function askHidden(question) {
  const { stdin, stdout } = process;
  return new Promise((resolve) => {
    let answer = "";
    stdout.write(question);
    stdin.setRawMode?.(true);
    stdin.setEncoding("utf8");
    stdin.ref?.();
    stdin.resume();
    stdin.on("data", function read(chunk) {
      // Penanda tempel dari terminal bukan bagian dari password.
      for (const char of chunk.replace(/\x1b\[20[01]~/g, "")) {
        if (char === "\u0003") process.exit(1);
        if (char === "\r" || char === "\n") {
          stdin.off("data", read);
          stdin.setRawMode?.(false);
          stdin.pause();
          stdin.unref?.();
          stdout.write("\n");
          resolve(answer.trim());
          return;
        }
        if (char === "\b" || char === "\x7f") {
          if (answer) stdout.write("\b \b");
          answer = answer.slice(0, -1);
        } else if (char >= " ") {
          answer += char;
          stdout.write("*");
        }
      }
    });
  });
}

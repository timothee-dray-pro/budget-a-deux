// Creates the tables and the two accounts. Safe to run again: it can be used to
// rename a member or reset a forgotten password (existing sessions are closed).
import { existsSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { migrate, query } from "../lib/db.ts";
import { hashPassword, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../lib/password.ts";

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);

if (!process.stdin.isTTY) {
  console.error("Lance cette commande dans un vrai terminal.");
  process.exit(1);
}

let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const terminal = createInterface({ input: process.stdin, output, terminal: true });
terminal.on("SIGINT", () => process.exit(1));

const ask = (question: string, secret = false) =>
  new Promise<string>((resolve) => {
    terminal.question(question, (answer) => {
      hidden = false;
      if (secret) process.stdout.write("\n");
      resolve(answer);
    });
    hidden = secret; // the question is already printed, only the typing is masked
  });

console.log(process.env.DATABASE_URL ? "Base : Neon\n" : "Base : locale (.data)\n");
await migrate();

for (const id of ["a", "b"]) {
  const [existing] = await query<{ name: string }>("select name from users where id = $1", [id]);
  const label = id === "a" ? "Première personne" : "Deuxième personne";
  let name = "";
  while (!name) {
    const answer = await ask(`${label} – prénom${existing ? ` [${existing.name}]` : ""} : `);
    name = answer.trim().slice(0, 20) || existing?.name || "";
  }
  for (;;) {
    const hint = existing ? " (vide = inchangé)" : "";
    const password = await ask(`Mot de passe de ${name}${hint} : `, true);
    if (!password && existing) {
      await query("update users set name = $2 where id = $1", [id, name]);
      break;
    }
    if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
      console.log(`Il faut au moins ${MIN_PASSWORD_LENGTH} caractères.`);
      continue;
    }
    if ((await ask("Confirme : ", true)) !== password) {
      console.log("Les deux saisies sont différentes.");
      continue;
    }
    await query(
      `insert into users (id, name, password_hash) values ($1, $2, $3)
       on conflict (id) do update set name = excluded.name, password_hash = excluded.password_hash`,
      [id, name, await hashPassword(password)],
    );
    await query("delete from sessions where user_id = $1", [id]);
    break;
  }
}

terminal.close();
console.log("\nC’est prêt.");
process.exit(0);

// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("IndicatoriAccertamenti");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("IndicatoriAccertamenti");
import { Card, Field, useTable, type SectionProps } from "../floware";

function numero(testo: string) {__mk();
  const valore = Number(testo.replaceAll("€", "").split(".").join("").replace(",", ".").trim());
  return Number.isFinite(valore) ? valore : 0;
}

export default function IndicatoriAccertamenti({ pageId }: SectionProps) {__mk();
  const table = useTable(pageId);
  if (!table) return null;
  const iStato = table.column("Stato pagamento");
  const iAgevolazione = table.column("Agevolazione ISEE");
  const iAccertato = table.column("Importo accertato");
  const iStanziato = table.column("Importo stanziato");
  if (iStato < 0 || iAgevolazione < 0 || iAccertato < 0 || iStanziato < 0) {
    return <Card title="Indicatori aggiornati dai dati"><p>Mancano una o più colonne necessarie: Stato pagamento, Agevolazione ISEE, Importo accertato e Importo stanziato.</p></Card>;
  }
  let morose = 0;
  let agevolate = 0;
  let incassato = 0;
  let stanziamento = 0;
  for (const riga of table.rows) {__mk();
    const pagato = riga[iStato] === "Pagato";
    if (!pagato) morose += 1;
    if (riga[iAgevolazione] === "Sì") agevolate += 1;
    if (pagato) incassato += numero(riga[iAccertato] || "");
    stanziamento += numero(riga[iStanziato] || "");
  }
  const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
  const percentuale = new Intl.NumberFormat("it-IT", { style: "percent", maximumFractionDigits: 2 });
  return (
    <Card title="Indicatori aggiornati dai dati">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-(--mk-subtle) p-4">
          <Field label="Pratiche morose"><strong className="text-2xl">{morose}</strong></Field>
          <p className="text-sm text-(--mk-muted)">Stato pagamento diverso da «Pagato».</p>
        </div>
        <div className="rounded-lg bg-(--mk-subtle) p-4">
          <Field label="Pratiche con agevolazione ISEE"><strong className="text-2xl">{agevolate}</strong></Field>
          <p className="text-sm text-(--mk-muted)">Agevolazione ISEE pari a «Sì».</p>
        </div>
        <div className="rounded-lg bg-(--mk-subtle) p-4">
          <Field label="Incassato sullo stanziamento"><strong className="text-2xl">{stanziamento !== 0 ? percentuale.format(incassato / stanziamento) : "Non calcolabile"}</strong></Field>
          <p className="text-sm text-(--mk-muted)">Calcolato su tutte le righe della pagina.</p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Incassato: importi accertati delle pratiche pagate">{euro.format(incassato)}</Field>
        <Field label="Stanziamento complessivo: somma Importo stanziato">{euro.format(stanziamento)}</Field>
      </div>
      <p className="mt-3 text-sm text-(--mk-muted)">{stanziamento !== 0 ? "Formula: " + euro.format(incassato) + " ÷ " + euro.format(stanziamento) + " × 100." : "Percentuale non calcolabile: lo stanziamento complessivo è zero."} Gli indicatori si aggiornano quando cambiano i dati.</p>
    </Card>
  );
}

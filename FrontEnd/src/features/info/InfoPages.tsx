import { CircleCheck, ShieldAlert } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { SourceLegend } from '@/components/listing/SourceBadge'
import { Button } from '@/components/ui/Button'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { Card } from '@/components/ui/misc'
import { photoCredits } from '@/data/photos'

function Prose({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <>
      <title>{`${title} · Locuința.md`}</title>
      <header className='border-b border-line bg-linear-to-br from-canvas via-white to-brand-50/60'>
        <div className='container-page max-w-4xl py-14'>
          <p className='flex items-center gap-2 eyebrow'>
            <span className='h-px w-6 bg-brand-600' aria-hidden /> Locuința.md
          </p>
          <h1 className='mt-3 text-4xl font-bold sm:text-5xl'>{title}</h1>
          {intro && <p className='mt-4 max-w-2xl text-lg text-muted'>{intro}</p>}
        </div>
      </header>
      <div className='container-page max-w-4xl space-y-6 py-10 leading-relaxed [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-3 [&>section]:rounded-[22px] [&>section]:border [&>section]:border-line [&>section]:bg-white [&>section]:p-6 [&>section]:shadow-xs sm:[&>section]:p-8'>
        {children}
      </div>
    </>
  )
}

export function AboutPage() {
  return (
    <Prose
      title='Despre Locuința.md'
      intro='Un site de anunțuri imobiliare pentru Chișinău în care fiecare apartament își păstrează istoricul.'
    >
      <section>
        <h2>De ce</h2>
        <p>
          Când cauți o locuință, anunțul îți spune doar ce vrea proprietarul să afli. Nu știi cât
          costa acum doi ani, dacă s-a renovat cu adevărat, de ce au plecat ultimii chiriași sau
          dacă blocul are probleme cu acoperișul.
        </p>
        <p>
          Aici fiecare apartament are o pagină proprie care rămâne și după ce anunțul se închide.
          Prețurile vechi, contractele, renovările și recenziile se adună în timp, iar fiecare
          informație spune de unde vine.
        </p>
      </section>

      <section id='surse' className='scroll-mt-24'>
        <h2>De unde vin datele</h2>
        <p className='mb-4'>
          Fiecare informație are o etichetă cu sursa ei. Le tratăm diferit, după cât de sigure sunt:
        </p>
        <SourceLegend />
      </section>

      <section>
        <h2>Fotografii</h2>
        <p>
          Fotografiile blocurilor și ale sectoarelor sunt de pe Wikimedia Commons. Anunțurile,
          persoanele și prețurile de pe site sunt fictive; proiectul este o demonstrație.
        </p>
        <ul className='mt-3 space-y-1 text-sm'>
          {photoCredits.map((credit) => (
            <li key={credit.file}>
              <a
                href={credit.source}
                target='_blank'
                rel='noreferrer'
                className='text-brand-700 hover:underline'
              >
                {credit.file}
              </a>{' '}
              — {credit.author}, {credit.license}
            </li>
          ))}
        </ul>
      </section>
    </Prose>
  )
}

const faq = [
  {
    q: 'Cât costă să public un anunț?',
    a: 'Nimic. Anunțurile sunt gratuite pentru persoane fizice și agenți.',
  },
  {
    q: 'Ce înseamnă „Acte verificate”?',
    a: 'Proprietarul ne-a arătat actul de proprietate, iar un moderator a verificat că numele și adresa se potrivesc. Documentul nu este publicat.',
  },
  {
    q: 'Pot vedea istoricul unei locuințe care nu are anunț?',
    a: 'Da. Caută adresa pe pagina „Verifică o locuință”. Dacă avem date despre ea, vezi tot raportul.',
  },
  {
    q: 'Cineva a scris ceva greșit despre apartamentul meu. Ce fac?',
    a: 'Pe pagina locuinței apasă „Raportează o problemă” sau „Adaugă o informație” și atașează un document. Moderatorul corectează datele.',
  },
  {
    q: 'Sunt publicate numele proprietarilor?',
    a: 'Nu. Arătăm doar perioadele de proprietate și cum au fost confirmate.',
  },
]

export function HelpPage() {
  const [sent, setSent] = useState(false)

  return (
    <Prose title='Ajutor'>
      <section>
        <h2>Întrebări frecvente</h2>
        <div className='divide-y divide-line rounded-2xl border border-line bg-white'>
          {faq.map(({ q, a }) => (
            <details key={q} className='group p-4'>
              <summary className='cursor-pointer font-semibold marker:text-brand-600'>{q}</summary>
              <p className='mt-2 text-sm text-muted'>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section>
        <Card className='flex gap-4 border-amber-200 bg-amber-50 p-5'>
          <ShieldAlert className='size-6 shrink-0 text-amber-700' aria-hidden />
          <div>
            <h2 className='!text-base'>Cum eviți o țeapă</h2>
            <ul className='mt-2 space-y-1 text-sm'>
              <li>Nu plăti avans înainte să vezi locuința și actele.</li>
              <li>Cere să vezi actul de proprietate sau procura agentului.</li>
              <li>Compară prețul cu istoricul locuinței și cu media din zonă.</li>
              <li>Semnează contractul de închiriere în scris.</li>
            </ul>
          </div>
        </Card>
      </section>

      <section>
        <h2>Scrie-ne</h2>
        {sent ? (
          <p className='flex items-center gap-2 rounded-xl bg-brand-50 p-4 text-sm' role='status'>
            <CircleCheck className='size-5 text-brand-700' aria-hidden /> Mesajul a ajuns la noi.
            Răspundem în cel mult o zi lucrătoare.
          </p>
        ) : (
          <form
            className='space-y-4'
            onSubmit={(event) => {
              event.preventDefault()
              // Backend: trimite mesajul către echipă.
              setSent(true)
            }}
          >
            <Field label='Email'>
              <Input type='email' autoComplete='email' required />
            </Field>
            <Field label='Mesaj'>
              <Textarea required minLength={10} rows={5} />
            </Field>
            <Button type='submit'>Trimite</Button>
          </form>
        )}
      </section>
    </Prose>
  )
}

export function TermsPage() {
  return (
    <Prose title='Termeni de utilizare' intro='Versiune demonstrativă, nu are valoare juridică.'>
      <section>
        <h2>Anunțurile</h2>
        <p>
          Publici doar locuințe pe care ai dreptul să le închiriezi sau să le vinzi, cu fotografii
          și prețuri reale.
        </p>
      </section>
      <section>
        <h2>Recenziile și informațiile despre locuințe</h2>
        <p>
          Scrii doar despre locuințe cu care ai avut o legătură reală. Nu publici date personale
          despre alți oameni. Moderatorii pot refuza sau corecta orice informație care nu poate fi
          susținută.
        </p>
      </section>
      <section>
        <h2>Contul</h2>
        <p>
          Ești responsabil pentru ce publici din contul tău. Contul poate fi închis dacă publici
          anunțuri false. Vezi și{' '}
          <Link to='/confidentialitate' className='text-brand-700 underline'>
            politica de confidențialitate
          </Link>
          .
        </p>
      </section>
    </Prose>
  )
}

export function PrivacyPage() {
  return (
    <Prose title='Confidențialitate' intro='Versiune demonstrativă, nu are valoare juridică.'>
      <section>
        <h2>Ce date păstrăm</h2>
        <ul>
          <li>Numele, emailul și telefonul din cont.</li>
          <li>Anunțurile, recenziile și mesajele tale.</li>
          <li>Documentele încărcate pentru verificare, pe care le vede doar moderatorul.</li>
        </ul>
      </section>
      <section>
        <h2>Ce publicăm</h2>
        <p>
          Recenziile apar doar cu prenumele și inițiala. Numele proprietarilor nu apar niciodată în
          istoricul unei locuințe.
        </p>
      </section>
      <section>
        <h2>În browser</h2>
        <p>
          Favoritele și lista de comparație sunt salvate local, în browserul tău, și le poți șterge
          oricând.
        </p>
      </section>
    </Prose>
  )
}

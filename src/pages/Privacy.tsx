import { useI18n } from '@/lib/i18n'
import { useMe } from '@/lib/account'
import { Frame } from './Frame'

const TEXT = {
  lt: [
    ['Ką saugome', 'Kai prisijungi per Steam, išsaugome tavo Steam ID, Steam vardą ir avatarą. Taip pat tai, ką pats įrašai profilyje: vardą, aprašymą, nustatymus, įrangą ir nuorodas. Slaptažodžių nesaugome ir jų nematome: Steam tik patvirtina, kad paskyra tavo.'],
    ['Iš kur statistika', 'Žaidimo statistika (Premier, FACEIT, rangai, mačai) imama iš viešo Leetify API pagal tavo Steam ID. Mes jos nekeičiame, tik rodome.'],
    ['Slapukai', 'Naudojame vieną būtiną slapuką, kad liktum prisijungęs (30 dienų). Reklamos ir sekimo slapukų nėra.'],
    ['Kas mato', 'Profilis yra viešas: jį mato visi, turintys nuorodą. Redagavime gali išjungti rodymą paieškoje ir mačų istoriją.'],
    ['Ištrynimas', 'Profilį gali ištrinti bet kada: Tavo profilis → Privatumas → Ištrinti profilį. Visi tavo įvesti duomenys pašalinami iš karto.'],
    ['Kontaktai', 'Klausimai ar prašymai dėl duomenų: parašyk per Twitch kanalą burnascs2.'],
  ],
  en: [
    ['What we store', 'When you sign in with Steam we store your Steam ID, Steam name and avatar, plus what you enter on your profile: name, bio, settings, gear and links. We never store or see passwords: Steam only confirms the account is yours.'],
    ['Where stats come from', 'Game stats (Premier, FACEIT, ranks, matches) come from the public Leetify API by your Steam ID. We show them as they are.'],
    ['Cookies', 'We use one necessary cookie to keep you signed in (30 days). No ads or tracking cookies.'],
    ['Who can see it', 'Profiles are public to anyone with the link. In the editor you can hide yourself from search and hide match history.'],
    ['Deleting', 'You can delete your profile any time: Your profile → Privacy → Delete profile. Everything you entered is removed right away.'],
    ['Contact', 'Questions or data requests: message the burnascs2 Twitch channel.'],
  ],
}

export function Privacy() {
  const { t, lang } = useI18n()
  const me = useMe()
  return (
    <Frame me={me}>
      <article className="glass mx-auto max-w-3xl rounded-lg p-6 lg:p-8">
        <h1 className="font-display text-4xl font-bold uppercase text-white">{t('Privacy policy')}</h1>
        {TEXT[lang].map(([h, p]) => (
          <section key={h} className="mt-6">
            <h2 className="font-display text-xl font-bold uppercase text-ember-300">{h}</h2>
            <p className="mt-1.5 leading-relaxed text-slate-300">{p}</p>
          </section>
        ))}
      </article>
    </Frame>
  )
}

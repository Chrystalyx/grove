import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Send } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { contactInfo } from './landingData'
import { Container, PillButton, SectionHeading } from './shared'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const emptyForm = { name: '', email: '', message: '' }

const fieldClass =
  'border-forest/15 bg-paper text-forest placeholder:text-forest/35 focus-visible:border-forest focus-visible:ring-lime-400/50'

function FieldError({ id, children }) {
  if (!children) return null
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
      {children}
    </p>
  )
}

export default function Contact() {
  const { t } = useTranslation()
  const [values, setValues] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
    if (status === 'sent') setStatus('idle')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const next = {}
    if (!values.name.trim()) next.name = 'Please tell us your name.'
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim()))
      next.email = 'Enter a valid email address.'
    if (values.message.trim().length < 10)
      next.message = 'Tell us a little more (at least 10 characters).'

    setErrors(next)
    if (Object.keys(next).length) return

    // No backend yet: simulate the request. Swap this for an axios.post() call.
    setStatus('sending')
    timerRef.current = setTimeout(() => {
      setStatus('sent')
      setValues(emptyForm)
    }, 900)
  }

  return (
    <section id="contact" className="bg-mist py-20 sm:py-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={t('contact.eyebrow')}
              title={t('contact.title')}
              description={t('contact.subtitle')}
            />

            <ul data-stagger className="mt-10 space-y-4">
              {contactInfo.map(({ icon: Icon, label, value, href }) => (
                <li
                  key={label}
                  data-stagger-item
                  className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-sm shadow-forest/5"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-forest text-lime-400">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest/50">
                      {label}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        className="font-semibold text-forest underline-offset-4 hover:underline"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="font-semibold text-forest">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div data-reveal="right" className="lg:col-span-7">
            <Card className="gap-0 rounded-4xl bg-white p-0 shadow-xl shadow-forest/10 ring-0">
              <CardContent className="p-6 sm:p-10">
                <h3 className="text-2xl font-semibold text-forest">
                  {t('contact.formTitle')}
                </h3>
                <p className="mt-1 text-sm text-forest/60">
                  Fields marked with * are required.
                </p>

                <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="contact-name" className="mb-2 block text-sm font-medium text-forest">
                        {t('contact.fullName')} *
                      </Label>
                      <Input
                        id="contact-name"
                        name="name"
                        autoComplete="name"
                        placeholder={t('contact.fullNamePlaceholder')}
                        value={values.name}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        className={cn('h-12 rounded-xl px-4', fieldClass)}
                      />
                      <FieldError id="contact-name-error">{errors.name}</FieldError>
                    </div>
                    <div>
                      <Label htmlFor="contact-email" className="mb-2 block text-sm font-medium text-forest">
                        {t('contact.emailAddress')} *
                      </Label>
                      <Input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder={t('contact.emailPlaceholder')}
                        value={values.email}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        className={cn('h-12 rounded-xl px-4', fieldClass)}
                      />
                      <FieldError id="contact-email-error">{errors.email}</FieldError>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="contact-message" className="mb-2 block text-sm font-medium text-forest">
                      {t('contact.message')} *
                    </Label>
                    <Textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      placeholder={t('contact.messagePlaceholder')}
                      value={values.message}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className={cn('min-h-36 rounded-xl px-4 py-3', fieldClass)}
                    />
                    <FieldError id="contact-message-error">{errors.message}</FieldError>
                  </div>

                  <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <PillButton
                      type="submit"
                      tone="dark"
                      icon={Send}
                      disabled={status === 'sending'}
                    >
                      {status === 'sending' ? t('contact.sending') : t('contact.submit')}
                    </PillButton>

                    {status === 'sent' && (
                      <p
                        role="status"
                        className="inline-flex items-center gap-2 rounded-full bg-lime-100 px-4 py-2 text-sm font-medium text-forest"
                      >
                        <CheckCircle2 className="size-4" />
                        {t('contact.successMessage')}
                      </p>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </section>
  )
}

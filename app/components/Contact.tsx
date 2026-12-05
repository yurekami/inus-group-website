"use client";

import { useActionState } from "react";
import { submitContact, ContactFormState } from "../actions/contact";
import { useLanguage } from "../i18n";

const initialState: ContactFormState = {
  success: false,
  message: "",
};

type OfficeKey =
  | "hanam"
  | "seoulIfc"
  | "gangnam"
  | "irvine"
  | "raleigh"
  | "singapore";

const offices: {
  country: "southKorea" | "usa" | "singapore";
  list: { key: OfficeKey; address: string }[];
}[] = [
  {
    country: "southKorea",
    list: [
      {
        key: "hanam",
        address:
          "(SKYPOLIS) DA-1041 135, Misagangbyeonhangang-ro hanam-si, Gyeonggi-do",
      },
      {
        key: "seoulIfc",
        address:
          "Two IFC Building, 10 Gukjegeumyung-ro, Yeongdeungpo-gu, Seoul",
      },
      {
        key: "gangnam",
        address: "(WeWork BLDG) 8F-112, 507. Teheran-ro, Gangnam-gu, Seoul",
      },
    ],
  },
  {
    country: "usa",
    list: [
      { key: "irvine", address: "43 Corporate Park STE 201, Irvine CA 92606" },
      { key: "raleigh", address: "4030 Wake Forest Rd, Raleigh, NC 27609" },
    ],
  },
  {
    country: "singapore",
    list: [
      {
        key: "singapore",
        address: "111 Somerset, #06-01I, 111 Somerset, 276306",
      },
    ],
  },
];

export function Contact() {
  const { t } = useLanguage();
  const [state, formAction, isPending] = useActionState(
    submitContact,
    initialState
  );
  const f = t.contact.form;
  const hasFieldErrors = !!state.errors && Object.keys(state.errors).length > 0;

  return (
    <section id="contact" className="section contact">
      <div className="container">
        <h2 className="display contact-title">
          {t.contact.title} {t.contact.titleHighlight}
        </h2>
        <p className="lede">{t.contact.description}</p>

        <div className="contact-grid">
          <div className="contact-form-wrapper">
            {state.success ? (
              <p className="contact-success" role="status">
                {f.success}
              </p>
            ) : (
              <form action={formAction} className="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name" className="form-label">
                      {f.name}
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                      className="form-input"
                      placeholder={f.namePlaceholder}
                      disabled={isPending}
                      aria-describedby={
                        state.errors?.name ? "name-error" : undefined
                      }
                    />
                    {state.errors?.name && (
                      <span id="name-error" className="form-error">
                        {f.validation.nameRequired}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="email" className="form-label">
                      {f.email}
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      className="form-input"
                      placeholder={f.emailPlaceholder}
                      disabled={isPending}
                      aria-describedby={
                        state.errors?.email ? "email-error" : undefined
                      }
                    />
                    {state.errors?.email && (
                      <span id="email-error" className="form-error">
                        {f.validation.emailRequired}
                      </span>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="company" className="form-label">
                      {f.company}
                    </label>
                    <input
                      type="text"
                      id="company"
                      name="company"
                      maxLength={200}
                      autoComplete="organization"
                      className="form-input"
                      placeholder={f.companyPlaceholder}
                      disabled={isPending}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="subject" className="form-label">
                      {f.subject}
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      className="form-select"
                      disabled={isPending}
                    >
                      {(
                        Object.keys(f.subjects) as (keyof typeof f.subjects)[]
                      ).map((key) => (
                        <option key={key} value={key}>
                          {f.subjects[key]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="message" className="form-label">
                    {f.message}
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={4}
                    className="form-textarea"
                    placeholder={f.messagePlaceholder}
                    disabled={isPending}
                    aria-describedby={
                      state.errors?.message ? "message-error" : undefined
                    }
                  />
                  {state.errors?.message && (
                    <span id="message-error" className="form-error">
                      {f.validation.messageRequired}
                    </span>
                  )}
                </div>

                {state.message && !state.success && (
                  <div className="form-message" role="alert">
                    {hasFieldErrors ? f.validation.fixErrors : f.error}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary form-submit"
                  disabled={isPending}
                >
                  {isPending && <span className="spinner" />}
                  {isPending ? f.sending : f.submit}
                </button>
              </form>
            )}
          </div>

          <div className="contact-info">
            <div className="contact-block">
              <h3>{t.contact.info.title}</h3>
              <a href="tel:+82218009584" className="contact-link">
                +82 02 1800-9584
              </a>
              <a href="tel:+823180287110" className="contact-link">
                +82 031-8028-7110
              </a>
              <a href="mailto:admin@inus-group.com" className="contact-link">
                admin@inus-group.com
              </a>
            </div>

            {offices.map((group) => (
              <div key={group.country} className="contact-block">
                <h3>{t.contact.info[group.country]}</h3>
                {group.list.map((office) => (
                  <address key={office.key} className="address-group">
                    <span className="address-label">
                      {t.contact.info.offices[office.key]}
                    </span>
                    {office.address}
                  </address>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

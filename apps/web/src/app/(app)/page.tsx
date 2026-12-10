import { t } from "@/i18n/fr";

export default function Home() {
  return (
    <section className="page">
      <h1 className="page__title">{t("page.dashboard.title")}</h1>
      <p>{t("page.dashboard.welcome")}</p>
    </section>
  );
}

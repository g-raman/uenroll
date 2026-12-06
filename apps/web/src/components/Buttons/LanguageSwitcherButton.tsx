import { useTranslation } from "react-i18next";
import { SegmentedSetting } from "./SegmentedSetting";

export function LanguageSwitcherButton() {
  const { i18n, t } = useTranslation();
  return (
    <SegmentedSetting
      label={t("calendar.language")}
      value={i18n.language.startsWith("fr") ? "fr" : "en"}
      options={[
        { value: "en", label: "English" },
        { value: "fr", label: "Français" },
      ]}
      onChange={language => void i18n.changeLanguage(language)}
    />
  );
}

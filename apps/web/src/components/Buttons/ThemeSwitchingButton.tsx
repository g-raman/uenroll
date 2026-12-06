import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";
import { SegmentedSetting } from "./SegmentedSetting";

export function ThemeSwitchingButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useTranslation();
  return (
    <SegmentedSetting
      label={t("calendar.theme")}
      value={resolvedTheme === "dark" ? "dark" : "light"}
      options={[
        { value: "light", label: t("theme.light") },
        { value: "dark", label: t("theme.dark") },
      ]}
      onChange={setTheme}
    />
  );
}

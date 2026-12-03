import CatalogManager from "../CatalogManager";

export default function ServicesSettingsPage() {
  return <CatalogManager title="Services" storageKey="practice-services" fields={["Service name", "Code", "Department", "Fee"]} />;
}

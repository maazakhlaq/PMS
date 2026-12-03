import CatalogManager from "../CatalogManager";

export default function InsuranceSettingsPage() {
  return <CatalogManager title="Insurance Plans" storageKey="insurance-plans" fields={["Payer name", "Plan name", "Phone", "Address"]} />;
}

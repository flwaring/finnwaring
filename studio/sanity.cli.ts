import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./environment";

export default defineCliConfig({
  api: { projectId, dataset },
  studioHost: "finnwaring",
  deployment: { appId: "wqzzr9ht9sz92tv8uwm14eao", autoUpdates: false },
});

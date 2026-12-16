import { initBotId } from "botid/client/core";

initBotId({
  protect: [{ path: "/api/updates-subscription", method: "POST", advancedOptions: { checkLevel: "basic" } }],
});

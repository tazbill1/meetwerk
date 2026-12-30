import { auth, defineMcp } from "@lovable.dev/mcp-js";
import calculateTurnoverCost from "./tools/calculate-turnover-cost";
import getPitchSummary from "./tools/get-pitch-summary";

// Build-time project ref; the sentinel only lets tool listing run without env.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "werkandme-mcp",
  title: "WerkandMe",
  version: "0.1.0",
  instructions:
    "Tools for the WerkandMe dealership engagement pitch. Use `get_pitch_summary` to brief the user on what WerkandMe does, and `calculate_turnover_cost` to run the ROI calculator with a dealership's numbers.",
  // Callers must sign in; tokens come from the app's sign-in service.
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [calculateTurnoverCost, getPitchSummary],
});

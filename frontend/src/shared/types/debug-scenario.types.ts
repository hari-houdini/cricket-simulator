import type { z } from "zod";

import type { debugScenarioSchema } from "./debug-scenario.schema";

/** A state the debug panel can jump to, derived from {@link debugScenarioSchema}. */
export type DebugScenario = z.infer<typeof debugScenarioSchema>;

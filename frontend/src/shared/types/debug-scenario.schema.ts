import { object, string } from "zod";

/**
 * One state the debug panel can jump to. The panel shows `title` on a button
 * and `description` under it. `id` is what the scenario runner takes.
 */
export const debugScenarioSchema = object({
  id: string().min(1),
  title: string().min(1),
  description: string().min(1),
});

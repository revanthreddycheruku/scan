import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { Route as IndexRoute } from "@/routes/index";
import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("validates known views and records unknown views instead of leaving them unvalidated", () => {
    const validate = IndexRoute.options.validateSearch as (search: Record<string, unknown>) => {
      view?: string;
      invalidView?: string;
    };

    expect(validate({})).toEqual({});
    expect(validate({ view: "home" })).toEqual({});
    expect(validate({ view: "scan" })).toEqual({ view: "scan" });
    expect(validate({ view: "nonexistent" })).toEqual({ invalidView: "nonexistent" });
  });
});

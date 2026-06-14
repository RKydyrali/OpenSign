import { describe, expect, it, vi } from "vitest";
import { debounce } from "@/lib/utils/debounce";

describe("debounce", () => {
  it("delays function invocation", () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 200);
    debounced("a");
    debounced("b");
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith("b");
    vi.useRealTimers();
  });
});

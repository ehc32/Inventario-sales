import type { PageResponse } from "./pagination.js";

type SuccessBody<T> = { status: number; message: string; data: T };

export const ApiResponse = {
  success<T>(data: T, message = "OK"): SuccessBody<T> {
    return { status: 200, message, data };
  },

  created<T>(data: T, message = "Created"): SuccessBody<T> {
    return { status: 201, message, data };
  },

  noContent(message = "No Content") {
    return { status: 204, message, data: null as unknown as never };
  },

  paginated<T>(items: T[], meta: PageResponse<T>["meta"]) {
    return { status: 200, message: "OK", data: items, meta };
  },
};

export type { SuccessBody };




"use client";

import { useCallback, useEffect, useState } from "react";
import { apiClient } from "./client";
import type { components } from "./types";

export type ServiceRead_ = components["schemas"]["ServiceRead"];
export type BookingRead_ = components["schemas"]["BookingRead"];
export type UserRead_ = components["schemas"]["UserRead"];

export type ApiStatus = "idle" | "loading" | "success" | "error";

// --------------------------------------------------
// Authentication
// --------------------------------------------------

const STORAGE_KEY = "frotnnedn_user";

/**
 * Get the JWT from localStorage and attach it as a Bearer token.
 */
function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return {};
    }

    const user = JSON.parse(raw);
    const token = user?.access_token;

    if (!token || typeof token !== "string") {
      return {};
    }

    return {
      Authorization: `Bearer ${token}`,
    };
  } catch {
    return {};
  }
}

// --------------------------------------------------
// Shared API state
// --------------------------------------------------

function useApi() {
  const [status, setStatus] = useState<ApiStatus>("idle");
  const [data, setData] = useState<unknown | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setStatus("loading");
    setError(null);
    setData(null);
  }, []);

  return {
    data,
    error,
    status,
    reload,
    setStatus,
    setError,
    setData,
  };
}

// --------------------------------------------------
// Error handling
// --------------------------------------------------

function getErrorMessage(res: unknown): string {
  if (res instanceof Error) {
    return res.message;
  }

  const typed = (
    res as {
      error?: {
        message?: string;
        detail?: unknown;
      };
    }
  ).error;

  if (typed?.message) {
    return typed.message;
  }

  if (typed?.detail) {
    const arr = Array.isArray(typed.detail)
      ? typed.detail
      : [typed.detail];

    const messages = arr
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }

        if (
          typeof item === "object" &&
          item !== null &&
          "msg" in item
        ) {
          return (item as { msg?: string }).msg;
        }

        return String(item);
      })
      .filter(Boolean);

    if (messages.length) {
      return messages.join(", ");
    }
  }

  return "Request failed";
}

// ==================================================
// SERVICES
// ==================================================

/**
 * Public: List active services.
 */

/**
 * Public: List active services.
 * Automatically fetches services when the component mounts.
 */
export function useListServices() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const fetchServices = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const res = await apiClient.GET("/api/v1/services/", {
        params: {
          query: {
            offset: 0,
            limit: 20,
          },
        },
      });

      if (res.error) {
        setError(getErrorMessage(res));
        setStatus("error");
        return;
      }

      setData(res.data ?? []);
      setStatus("success");
    } catch (err: unknown) {
      setError(getErrorMessage(err));
      setStatus("error");
    }
  }, [setData, setError, setStatus]);

  // Automatically fetch when the component using this hook mounts.
  useEffect(() => {
    void fetchServices();
  }, [fetchServices]);

  // Allow the list to refresh after creating a service.
  useEffect(() => {
    window.addEventListener("services:created", fetchServices);

    return () => {
      window.removeEventListener("services:created", fetchServices);
    };
  }, [fetchServices]);

  return {
    data: data as ServiceRead_[] | null,
    error,
    status,
    reload: fetchServices,
  };
}

/**
 * Public: Get a service by ID.
 */
export function useGetService() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const [serviceId, setServiceId] = useState("");

  const fetch = useCallback(
    async (id?: string) => {
      const idToUse = id ?? serviceId;

      if (!idToUse) {
        return;
      }

      setStatus("loading");
      setError(null);

      try {
        const res = await apiClient.GET(
          "/api/v1/services/{service_id}",
          {
            params: {
              path: {
                service_id: idToUse,
              },
            },
          }
        );

        if (res.error) {
          setError(getErrorMessage(res));
          setStatus("error");
          return;
        }

        setData(res.data ?? null);
        setStatus("success");
      } catch (err: unknown) {
        setError(getErrorMessage(err));
        setStatus("error");
      }
    },
    [serviceId, setError, setStatus, setData]
  );

  const trigger = useCallback(() => {
    if (serviceId) {
      fetch();
    }
  }, [serviceId, fetch]);

  useEffect(() => {
    if (serviceId) {
      fetch();
    }
  }, [serviceId, fetch]);

  return {
    data: data as ServiceRead_ | null,
    error,
    status,
    reload: trigger,
    setServiceId,
  };
}

/**
 * Protected: Admin creates a service.
 */
export function useCreateService() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const create = useCallback(
    async (input: {
      name: string;
      description?: string | null;
      price: number;
      duration_minutes: number;
    }) => {
      setStatus("loading");
      setError(null);

      try {
        const res = await apiClient.POST("/api/v1/services/", {
          body: input,
          headers: getAuthHeaders(),
        });

        if (res.error) {
          setError(getErrorMessage(res));
          setStatus("error");

          return {
            success: false,
            message: getErrorMessage(res),
          } as const;
        }

        setData(res.data ?? null);
        setStatus("success");

        return {
          success: true,
          data: res.data as ServiceRead_,
        } as const;
      } catch (err: unknown) {
        setError(getErrorMessage(err));
        setStatus("error");

        return {
          success: false,
          message: getErrorMessage(err),
        } as const;
      }
    },
    [setData, setError, setStatus]
  );

  return {
    data: data as ServiceRead_ | null,
    error,
    status,
    create,
    setError,
  };
}

/**
 * Protected: Admin deletes a service.
 */
export function useDeleteService() {
  const {
    error,
    status,
    setStatus,
    setError,
  } = useApi();

  const remove = useCallback(
    async (serviceId: string) => {
      setStatus("loading");
      setError(null);

      try {
        const res = await apiClient.DELETE(
          "/api/v1/services/{service_id}",
          {
            params: {
              path: {
                service_id: serviceId,
              },
            },
            headers: getAuthHeaders(),
          }
        );

        if (res.error) {
          setError(getErrorMessage(res));
          setStatus("error");

          return {
            success: false,
            message: getErrorMessage(res),
          } as const;
        }

        setStatus("success");

        return {
          success: true,
        } as const;
      } catch (err: unknown) {
        setError(getErrorMessage(err));
        setStatus("error");

        return {
          success: false,
          message: getErrorMessage(err),
        } as const;
      }
    },
    [setError, setStatus]
  );

  return {
    error,
    status,
    remove,
  };
}

/**
 * Protected: Admin updates a service.
 */
export function useUpdateService() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const update = useCallback(
    async (
      serviceId: string,
      input: {
        name?: string | null;
        description?: string | null;
        price?: number | null;
        duration_minutes?: number | null;
      }
    ) => {
      setStatus("loading");
      setError(null);

      try {
        const res = await apiClient.PATCH(
          "/api/v1/services/{service_id}",
          {
            params: {
              path: {
                service_id: serviceId,
              },
            },
            body: input,
            headers: getAuthHeaders(),
          }
        );

        if (res.error) {
          setError(getErrorMessage(res));
          setStatus("error");

          return {
            success: false,
            message: getErrorMessage(res),
          } as const;
        }

        setData(res.data ?? null);
        setStatus("success");

        return {
          success: true,
          data: res.data as ServiceRead_,
        } as const;
      } catch (err: unknown) {
        setError(getErrorMessage(err));
        setStatus("error");

        return {
          success: false,
          message: getErrorMessage(err),
        } as const;
      }
    },
    [setData, setError, setStatus]
  );

  return {
    data: data as ServiceRead_ | null,
    error,
    status,
    update,
  };
}

// ==================================================
// BOOKINGS
// ==================================================

/**
 * Protected: Admin lists all bookings.
 */
export function useListBookings() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const fetch = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const res = await apiClient.GET("/api/v1/bookings/", {
        params: {},
        headers: getAuthHeaders(),
      });

      if (res.error) {
        setError(getErrorMessage(res));
        setStatus("error");
        return;
      }

      setData(res.data ?? []);
      setStatus("success");
    } catch (err: unknown) {
      setError(getErrorMessage(err));
      setStatus("error");
    }
  }, [setData, setError, setStatus]);

  return {
    data: data as BookingRead_[] | null,
    error,
    status,
    reload: fetch,
  };
}

/**
 * Protected: Customer creates a booking.
 */
export function useCreateBooking() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const create = useCallback(
    async (input: {
      service_id: string;
      scheduled_at: string;
      notes?: string | null;
    }) => {
      setStatus("loading");
      setError(null);

      try {
        const res = await apiClient.POST("/api/v1/bookings/", {
          body: input,
          headers: getAuthHeaders(),
        });

        if (res.error) {
          setError(getErrorMessage(res));
          setStatus("error");

          return {
            success: false,
            message: getErrorMessage(res),
          } as const;
        }

        setData(res.data ?? null);
        setStatus("success");

        return {
          success: true,
          data: res.data as BookingRead_,
        } as const;
      } catch (err: unknown) {
        setError(getErrorMessage(err));
        setStatus("error");

        return {
          success: false,
          message: getErrorMessage(err),
        } as const;
      }
    },
    [setData, setError, setStatus]
  );

  return {
    data: data as BookingRead_ | null,
    error,
    status,
    create,
  };
}

/**
 * Protected: Customer cancels their own booking.
 */
export function useCancelBooking() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const cancel = useCallback(
    async (bookingId: string) => {
      setStatus("loading");
      setError(null);

      try {
        const res = await apiClient.POST(
          "/api/v1/bookings/{booking_id}/cancel",
          {
            params: {
              path: {
                booking_id: bookingId,
              },
            },
            headers: getAuthHeaders(),
          }
        );

        if (res.error) {
          setError(getErrorMessage(res));
          setStatus("error");

          return {
            success: false,
            message: getErrorMessage(res),
          } as const;
        }

        setData(res.data ?? null);
        setStatus("success");

        return {
          success: true,
          data: res.data as BookingRead_,
        } as const;
      } catch (err: unknown) {
        setError(getErrorMessage(err));
        setStatus("error");

        return {
          success: false,
          message: getErrorMessage(err),
        } as const;
      }
    },
    [setData, setError, setStatus]
  );

  return {
    data: data as BookingRead_ | null,
    error,
    status,
    cancel,
  };
}

/**
 * Protected: Customer retrieves their own bookings.
 */
export function useGetMyBookings() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const fetch = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const res = await apiClient.GET("/api/v1/bookings/me", {
        params: {},
        headers: getAuthHeaders(),
      });

      if (res.error) {
        setError(getErrorMessage(res));
        setStatus("error");
        return;
      }

      setData(res.data ?? []);
      setStatus("success");
    } catch (err: unknown) {
      setError(getErrorMessage(err));
      setStatus("error");
    }
  }, [setData, setError, setStatus]);

  return {
    data: data as BookingRead_[] | null,
    error,
    status,
    reload: fetch,
  };
}

/**
 * Protected: Admin updates a booking's status.
 */
export function useUpdateBookingStatus() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const update = useCallback(
    async (
      bookingId: string,
      status:
        | "PENDING"
        | "CONFIRMED"
        | "IN_PROGRESS"
        | "COMPLETED"
        | "CANCELLED"
    ) => {
      setStatus("loading");
      setError(null);

      try {
        const res = await apiClient.PATCH(
          "/api/v1/bookings/{booking_id}/status",
          {
            params: {
              path: {
                booking_id: bookingId,
              },
            },
            body: {
              status,
            },
            headers: getAuthHeaders(),
          }
        );

        if (res.error) {
          setError(getErrorMessage(res));
          setStatus("error");

          return {
            success: false,
            message: getErrorMessage(res),
          } as const;
        }

        setData(res.data ?? null);
        setStatus("success");

        return {
          success: true,
          data: res.data as BookingRead_,
        } as const;
      } catch (err: unknown) {
        setError(getErrorMessage(err));
        setStatus("error");

        return {
          success: false,
          message: getErrorMessage(err),
        } as const;
      }
    },
    [setData, setError, setStatus]
  );

  return {
    data: data as BookingRead_ | null,
    error,
    status,
    update,
  };
}

// ==================================================
// AUTHENTICATION
// ==================================================

/**
 * Public: Login.
 */
export function useLogin() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const login = useCallback(
    async (email: string, password: string) => {
      setStatus("loading");
      setError(null);

      try {
        const res = await apiClient.POST("/api/v1/auth/login", {
          body: {
            email,
            password,
          },
        });

        if (res.error) {
          setError(getErrorMessage(res));
          setStatus("error");

          return {
            success: false,
            message: getErrorMessage(res),
          } as const;
        }

        setData(res.data ?? null);
        setStatus("success");

        return {
          success: true,
          data: res.data as {
            access_token: string;
            token_type: string;
          },
        } as const;
      } catch (err: unknown) {
        setError(getErrorMessage(err));
        setStatus("error");

        return {
          success: false,
          message: getErrorMessage(err),
        } as const;
      }
    },
    [setData, setError, setStatus]
  );

  return {
    data: data as {
      access_token: string;
      token_type: string;
    } | null,
    error,
    status,
    login,
  };
}

/**
 * Public: Register.
 */
export function useRegister() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const register = useCallback(
    async (
      email: string,
      password: string,
      fullName?: string | null
    ) => {
      setStatus("loading");
      setError(null);

      try {
        const res = await apiClient.POST("/api/v1/auth/register", {
          body: {
            email,
            password,
            full_name: fullName,
          },
        });

        if (res.error) {
          setError(getErrorMessage(res));
          setStatus("error");

          return {
            success: false,
            message: getErrorMessage(res),
          } as const;
        }

        setData(res.data ?? null);
        setStatus("success");

        return {
          success: true,
          data: res.data as UserRead_,
        } as const;
      } catch (err: unknown) {
        setError(getErrorMessage(err));
        setStatus("error");

        return {
          success: false,
          message: getErrorMessage(err),
        } as const;
      }
    },
    [setData, setError, setStatus]
  );

  return {
    data: data as UserRead_ | null,
    error,
    status,
    register,
  };
}

/**
 * Protected: Get the currently authenticated user.
 */
export function useMe() {
  const {
    data,
    error,
    status,
    setStatus,
    setError,
    setData,
  } = useApi();

  const fetch = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const res = await apiClient.GET("/api/v1/auth/me", {
        params: {},
        headers: getAuthHeaders(),
      });

      if (res.error) {
        setError(getErrorMessage(res));
        setStatus("error");
        return;
      }

      setData(res.data ?? null);
      setStatus("success");
    } catch (err: unknown) {
      setError(getErrorMessage(err));
      setStatus("error");
    }
  }, [setData, setError, setStatus]);

  return {
    data: data as UserRead_ | null,
    error,
    status,
    reload: fetch,
  };
}

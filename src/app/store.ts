import { configureStore } from "@reduxjs/toolkit";
import { countriesApi } from "../features/countries/api";
import { reviewsApi } from "../features/reviews/api";

export const store = configureStore({
  reducer: {
    [countriesApi.reducerPath]: countriesApi.reducer,
    [reviewsApi.reducerPath]: reviewsApi.reducer,
  },
  middleware: (gDM) =>
    gDM().concat(countriesApi.middleware, reviewsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
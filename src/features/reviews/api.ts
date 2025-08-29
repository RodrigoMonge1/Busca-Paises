import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

//JSONPlaceholder
export type JPPost = {
  userId: number;
  id: number;
  title: string;
  body: string;
};

//CREAR - EDITAR
export type CreateFeedbackInput = {
  title: string;
  body: string;
  userId: number; // 1
};

export type WithCountryCode<T = unknown> = T & { countryCode: string };

export const reviewsApi = createApi({
  reducerPath: "reviewsApi",
  baseQuery: fetchBaseQuery({ baseUrl: "https://jsonplaceholder.typicode.com/" }),
  tagTypes: ["Review", "ReviewList"],
  endpoints: (b) => ({

    // LISTA DE RESEÑAS POR PAÍS
    listReviewsByCountry: b.query<JPPost[], string>({
      query: () => `posts?userId=1`,
      transformResponse: (posts: JPPost[], _meta, code) =>
        posts.filter((p) => p.title?.startsWith(`[${code}]`)),
      providesTags: (_res, _err, code) => [{ type: "ReviewList", id: code }],
    }),

    // DETALLE DE LA RESEÑA PORID
    getReview: b.query<JPPost, number>({
      query: (id) => `posts/${id}`,
      providesTags: (_res, _err, id) => [{ type: "Review", id }],
    }),

    // CREAR RESEÑA
    createFeedback: b.mutation<JPPost, WithCountryCode<CreateFeedbackInput>>({
      query: ({ countryCode, ...payload }) => ({
        url: "posts",
        method: "POST",
        body: payload,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data: created } = await queryFulfilled;
          // INSERTAR CACHE
          dispatch(
            reviewsApi.util.updateQueryData(
              "listReviewsByCountry",
              arg.countryCode,
              (draft) => {
                // usamos el title que enviamos (contiene [CC])
                draft.unshift({ ...created, title: arg.title });
              }
            )
          );
        } catch {
          // MANEJAR ERROR
        }
      },
    }),

    /** ACTUALIZAR RESEÑA */
    updateReview: b.mutation<
      JPPost,
      WithCountryCode<{ id: number; data: CreateFeedbackInput }>
    >({
      query: ({ id, data }) => ({
        url: `posts/${id}`,
        method: "PUT",
        body: data,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data: updated } = await queryFulfilled;

          // ACTUALIZA CACHE DEL DETALLE
          dispatch(
            reviewsApi.util.updateQueryData("getReview", arg.id, () => updated)
          );

          // ACTUALIZAR CACHE DE LA LISTA
          dispatch(
            reviewsApi.util.updateQueryData(
              "listReviewsByCountry",
              arg.countryCode,
              (draft) => {
                const i = draft.findIndex((p) => p.id === arg.id);
                if (i >= 0) draft[i] = { ...updated, title: arg.data.title };
              }
            )
          );
        } catch {
          // MANEJO DE ERROR
        }
      },
    }),

    /**   ELIMINAR RESEÑA */
    deleteReview: b.mutation<
      { success: boolean; id: number },
      WithCountryCode<{ id: number }>
    >({
      query: ({ id }) => ({ url: `posts/${id}`, method: "DELETE" }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        // QUITAR RESEÑA DE LA LISTA
        const patch = dispatch(
          reviewsApi.util.updateQueryData(
            "listReviewsByCountry",
            arg.countryCode,
            (draft) => {
              const i = draft.findIndex((p) => p.id === arg.id);
              if (i >= 0) draft.splice(i, 1);
            }
          )
        );
        try {
          await queryFulfilled;
        } catch {
          // Revertir si falla
          patch.undo();
        }
      },
    }),

  }),
});

export const {
  useListReviewsByCountryQuery,
  useGetReviewQuery,
  useCreateFeedbackMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
} = reviewsApi;

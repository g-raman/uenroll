import { ResultAsync } from "neverthrow";
import { z } from "zod";

const query = `query TeacherSearchPaginationQuery($count: Int!, $cursor: String, $query: TeacherSearchQuery!) {
  search: newSearch {
    teachers(query: $query, first: $count, after: $cursor) {
      didFallback
      resultCount
      pageInfo { hasNextPage endCursor }
      edges { node { legacyId firstName lastName avgRating numRatings } }
    }
  }
}`;

const teachersSchema = z.object({
  didFallback: z.literal(false),
  resultCount: z.int().positive(),
  pageInfo: z.object({
    hasNextPage: z.boolean(),
    endCursor: z.string().nullable(),
  }),
  edges: z
    .array(
      z.object({
        node: z.object({
          legacyId: z.int().positive(),
          firstName: z.string(),
          lastName: z.string(),
          avgRating: z.number().min(0).max(5).nullable(),
          numRatings: z.int().nonnegative(),
        }),
      }),
    )
    .nonempty(),
});

const responseSchema = z.object({
  errors: z.array(z.unknown()).max(0).optional(),
  data: z.object({ search: z.object({ teachers: teachersSchema }) }),
});

export const fetchProfessorRatings = ResultAsync.fromThrowable(
  async (cursor: string | null) => {
    const response = await fetch("https://www.ratemyprofessors.com/graphql", {
      method: "POST",
      signal: AbortSignal.timeout(30_000),
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "uEnroll-scraper/1.0",
      },
      body: JSON.stringify({
        query,
        variables: {
          count: 1000,
          cursor,
          query: { text: "", schoolID: btoa("School-1452"), fallback: false },
        },
      }),
    });
    if (!response.ok)
      throw new Error(`RateMyProfessors returned HTTP ${response.status}`);
    const { data } = responseSchema.parse(await response.json());
    const { edges, pageInfo, resultCount } = data.search.teachers;
    if (pageInfo.hasNextPage && !pageInfo.endCursor)
      throw new Error("Missing next professor cursor");
    return {
      ratings: edges.map(({ node }) => ({
        profileId: node.legacyId,
        name: `${node.firstName} ${node.lastName}`.trim().replace(/\s+/g, " "),
        averageScore: node.avgRating,
        ratingCount: node.numRatings,
      })),
      nextCursor: pageInfo.hasNextPage ? pageInfo.endCursor : null,
      resultCount,
    };
  },
  error => (error instanceof Error ? error : new Error(String(error))),
);

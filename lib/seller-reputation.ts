import { prisma } from "./prisma";

export async function getSellerReputation(sellerId: string) {
  const [reviews, completedSales] = await prisma.$transaction([
    prisma.review.aggregate({
      where: {
        sale: {
          status: "CONFIRMED",
          vehicle: { sellerId },
        },
      },
      _avg: { rating: true },
      _count: { _all: true },
    }),
    prisma.sale.count({
      where: {
        status: "CONFIRMED",
        vehicle: { sellerId },
      },
    }),
  ]);

  return {
    ratingAverage: reviews._avg.rating,
    reviewCount: reviews._count._all,
    completedSales,
  };
}

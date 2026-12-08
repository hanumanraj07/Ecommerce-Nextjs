import { connectToDatabase } from "@/lib/mongodb";
import Review from "@/models/review";
import ReviewForm from "@/components/reviews/ReviewForm";

export default async function ReviewList({ productId }: { productId: string }) {
  await connectToDatabase();
  const reviews = await Review.find({ product: productId }).populate("user", "name").sort({ createdAt: -1 }).lean();
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">Customer reviews</h2>
      {reviews.length === 0 ? (
        <p className="mt-4 text-slate-500">No reviews yet.</p>
      ) : (
        <div className="mt-5 space-y-4">
          {reviews.map((review) => (
            <article key={review._id.toString()} className="rounded-xl border p-5">
              <div className="flex justify-between">
                <p className="font-semibold">{(review.user as unknown as { name: string }).name}</p>
                <span className="text-amber-600">★ {review.rating}</span>
              </div>
              <p className="mt-2 text-slate-600">{review.comment}</p>
              <span className="mt-3 inline-block rounded bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">Verified purchase</span>
            </article>
          ))}
        </div>
      )}
      <ReviewForm productId={productId} />
    </section>
  );
}

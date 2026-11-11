
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { getBookings } from "../services/bookingService";

import {
  createReview,
  getMyReviews,
  getPublicReviews,
  updateReview,
  deleteReview,
  type ReviewCategories,
} from "../services/reviewService";

import "./Reviews.css";

interface BookingItem {
  _id: string;
  bookingReference: string;
  status: string;
  paymentStatus: string;
  flight?: {
    flightNumber?: string;
    airline?: {
      name?: string;
    };
  };
}

interface ReviewItem {
  _id: string;
  rating: number;
  title?: string;
  comment: string;
  categories?: ReviewCategories;
  isApproved?: boolean;
  moderationStatus?: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  createdAt?: string;

  flight?: {
    flightNumber?: string;
  };

  airline?: {
    name?: string;
  };

  userId?: {
    firstName?: string;
    lastName?: string;
  };
}
const emptyCategories: ReviewCategories = {
  cleanliness: 0,
  comfort: 0,
  staffService: 0,
  valueForMoney: 0,
};

function extractReviews(result: any): ReviewItem[] {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.reviews)) return result.reviews;
  if (Array.isArray(result?.data?.reviews)) return result.data.reviews;
  return [];
}

function StarRating({
  value,
  onChange,
  interactive = false,
}: {
  value: number;
  onChange?: (rating: number) => void;
  interactive?: boolean;
}) {
  return (
    <div className="review-stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={star <= value ? "star active" : "star"}
          disabled={!interactive}
          onClick={() => onChange?.(star)}
          aria-label={`${star} stars`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function Reviews() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [myReviews, setMyReviews] = useState<ReviewItem[]>([]);
  const [publicReviews, setPublicReviews] = useState<ReviewItem[]>([]);

  const [bookingId, setBookingId] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [categories, setCategories] =
    useState<ReviewCategories>(emptyCategories);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"write" | "mine" | "public">(
    "write"
  );

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadReviews() {
    try {
      setLoading(true);
      setError("");

      const [bookingResult, myResult, publicResult] =
        await Promise.all([
          getBookings(),
          getMyReviews(),
          getPublicReviews({ page: 1, limit: 20, sort: "newest" }),
        ]);

console.log("BOOKING API RESPONSE:", bookingResult);

const bookingList = Array.isArray(bookingResult)
  ? bookingResult
  : [];

console.log(
  "ELIGIBLE BOOKINGS:",
  bookingList.filter(
    (booking: any) =>
      booking.status === "completed" &&
      booking.paymentStatus === "paid"
  )
);

setBookings(bookingList);

      setMyReviews(extractReviews(myResult));
      setPublicReviews(extractReviews(publicResult));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load reviews."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews();
  }, []);

  const eligibleBookings = bookings.filter(
    (booking) =>
      booking.status === "completed" &&
      booking.paymentStatus === "paid" &&
      !myReviews.some(
        (review) =>
          (review as any).booking === booking._id ||
          (review as any).booking?._id === booking._id
      )
  );

  function resetForm() {
    setBookingId("");
    setRating(5);
    setTitle("");
    setComment("");
    setCategories(emptyCategories);
    setEditingId(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (rating < 1 || rating > 5) {
      setError("Please select a rating.");
      return;
    }

    if (comment.trim().length < 5) {
      setError("Comment must contain at least 5 characters.");
      return;
    }

    if (!editingId && !bookingId) {
      setError("Please select a completed booking.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const cleanCategories = Object.fromEntries(
        Object.entries(categories).filter(
          ([, value]) => value !== undefined && value > 0
        )
      ) as ReviewCategories;

      if (editingId) {
        await updateReview(editingId, {
          rating,
          title: title.trim() || undefined,
          comment: comment.trim(),
          ...(Object.keys(cleanCategories).length > 0
            ? { categories: cleanCategories }
            : {}),
        });

        setMessage("Review updated successfully.");
      } else {
        await createReview({
          bookingId,
          rating,
          title: title.trim() || undefined,
          comment: comment.trim(),
          ...(Object.keys(cleanCategories).length > 0
            ? { categories: cleanCategories }
            : {}),
        });

        setMessage(
          "Review submitted successfully. It will appear publicly after admin approval."
        );
      }

      resetForm();
      await loadReviews();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit review."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(review: ReviewItem) {
    if (review.isApproved) {
      setError("Approved reviews cannot be edited.");
      return;
    }

    setEditingId(review._id);
    setRating(review.rating);
    setTitle(review.title || "");
    setComment(review.comment);
    setCategories({
      cleanliness: review.categories?.cleanliness || 0,
      comfort: review.categories?.comfort || 0,
      staffService: review.categories?.staffService || 0,
      valueForMoney: review.categories?.valueForMoney || 0,
    });

    setActiveTab("write");
    setMessage("");
    setError("");
  }

  async function handleDelete(reviewId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await deleteReview(reviewId);

      setMessage("Review deleted successfully.");
      await loadReviews();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete review."
      );
    }
  }

  function updateCategory(
    category: keyof ReviewCategories,
    value: number
  ) {
    setCategories((previous) => ({
      ...previous,
      [category]: value,
    }));
  }

  return (
    <>
      <Navbar />

      <main className="reviews-page">
        <section className="reviews-hero">
          <span className="reviews-eyebrow">SKYROUTE COMMUNITY</span>
          <h1>Reviews & Ratings</h1>
          <p>
            Share your travel experience and help other travellers
            choose better flights.
          </p>
        </section>

        <section className="reviews-container">
          <div className="reviews-tabs">
            <button
              className={activeTab === "write" ? "selected" : ""}
              onClick={() => setActiveTab("write")}
            >
              Write Review
            </button>

            <button
              className={activeTab === "mine" ? "selected" : ""}
              onClick={() => setActiveTab("mine")}
            >
              My Reviews ({myReviews.length})
            </button>

            <button
              className={activeTab === "public" ? "selected" : ""}
              onClick={() => setActiveTab("public")}
            >
              Public Reviews
            </button>
          </div>

          {message && (
            <div className="review-message success">{message}</div>
          )}

          {error && (
            <div className="review-message error">{error}</div>
          )}

          {loading ? (
            <div className="reviews-loading">Loading reviews...</div>
          ) : (
            <>
              {activeTab === "write" && (
                <section className="review-form-card">
                  <h2>
                    {editingId ? "Edit Your Review" : "Share Your Experience"}
                  </h2>

                  <form onSubmit={handleSubmit}>
                    {editingId &&
  myReviews.find((review) => review._id === editingId)
    ?.moderationStatus === "rejected" && (
    <div className="review-rejection-notice">
      <strong>Your previous review was rejected.</strong>

      <p>
        Reason:{" "}
        {myReviews.find((review) => review._id === editingId)
          ?.rejectionReason || "No reason provided"}
      </p>

      <small>
        Update your review and submit it again for admin approval.
      </small>
    </div>
  )}
                    {!editingId && (
                      <div className="review-field">
                        <label>Select Completed Booking</label>

                        <select
                          value={bookingId}
                          onChange={(event) =>
                            setBookingId(event.target.value)
                          }
                          required
                        >
                          <option value="">Choose a booking</option>

                          {eligibleBookings.map((booking) => (
                            <option
                              key={booking._id}
                              value={booking._id}
                            >
                              {booking.bookingReference} -{" "}
                              {booking.flight?.flightNumber || "Flight"}
                            </option>
                          ))}
                        </select>

                        {eligibleBookings.length === 0 && (
                          <small>
                            No eligible completed and paid bookings found.
                          </small>
                        )}
                      </div>
                    )}

                    <div className="review-field">
                      <label>Overall Rating</label>
                      <StarRating
                        value={rating}
                        onChange={setRating}
                        interactive
                      />
                      <small>{rating} out of 5 stars</small>
                    </div>

                    <div className="review-field">
                      <label>Review Title</label>
                      <input
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Example: Amazing flight experience"
                        maxLength={100}
                      />
                    </div>

                    <div className="review-field">
                      <label>Your Experience</label>
                      <textarea
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        placeholder="Tell us about your journey..."
                        rows={5}
                        minLength={5}
                        maxLength={2000}
                        required
                      />
                    </div>

                    <h3>Rate Individual Categories</h3>

                    {(
                      [
                        ["cleanliness", "Cleanliness"],
                        ["comfort", "Comfort"],
                        ["staffService", "Staff Service"],
                        ["valueForMoney", "Value for Money"],
                      ] as const
                    ).map(([key, label]) => (
                      <div className="category-rating" key={key}>
                        <span>{label}</span>

                        <StarRating
                          value={categories[key] || 0}
                          interactive
                          onChange={(value) =>
                            updateCategory(key, value)
                          }
                        />
                      </div>
                    ))}

                    <div className="review-actions">
                      <button
                        type="submit"
                        className="review-submit"
                        disabled={submitting || (!editingId && !eligibleBookings.length)}
                      >
                        {submitting
                          ? "Submitting..."
                          : editingId
                            ? "Update Review"
                            : "Submit Review"}
                      </button>

                      {editingId && (
                        <button
                          type="button"
                          className="review-cancel"
                          onClick={resetForm}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                  </form>
                </section>
              )}

              {activeTab === "mine" && (
                <section className="review-list">
                  <h2>My Reviews</h2>

                  {myReviews.length === 0 ? (
                    <p className="review-empty">
                      You haven't submitted any reviews yet.
                    </p>
                  ) : (
                    myReviews.map((review) => (
                      <article className="review-card" key={review._id}>
                        <div className="review-card-top">
                          <StarRating value={review.rating} />

                 <span
  className={`approval ${
    review.moderationStatus === "approved" || review.isApproved
      ? "approved"
      : review.moderationStatus === "rejected"
        ? "rejected"
        : "pending"
  }`}
>
  {review.moderationStatus === "rejected"
    ? "Rejected"
    : review.isApproved
      ? "Approved"
      : "Pending Approval"}
</span>
                        </div>

                        <h3>{review.title || "Travel Experience"}</h3>
                        <p>{review.comment}</p>

                        {review.moderationStatus === "rejected" && (
  <div className="review-rejection-notice">
    <strong>Rejection reason</strong>
    <p>
      {review.rejectionReason || "No reason provided"}
    </p>
    <small>
      You can edit this review and submit it again.
    </small>
  </div>
)}

                        <small>
                          {review.flight?.flightNumber || "Flight"} ·{" "}
                          {review.airline?.name || "Airline"}
                        </small>

                        <div className="review-actions">
                          {!review.isApproved && (
                            <button
                              className="review-edit"
                              onClick={() => handleEdit(review)}
                            >
                              Edit
                            </button>
                          )}

                          <button
                            className="review-delete"
                            onClick={() => handleDelete(review._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    ))
                  )}
                </section>
              )}

              {activeTab === "public" && (
                <section className="review-list">
                  <h2>Traveller Reviews</h2>

                  {publicReviews.length === 0 ? (
                    <p className="review-empty">
                      No approved reviews available yet.
                    </p>
                  ) : (
                    publicReviews.map((review) => (
                      <article className="review-card" key={review._id}>
                        <div className="review-card-top">
                          <StarRating value={review.rating} />

                          <small>
                            {review.createdAt
                              ? new Date(review.createdAt).toLocaleDateString()
                              : ""}
                          </small>
                        </div>

                        <h3>{review.title || "Traveller Review"}</h3>
                        <p>{review.comment}</p>

                        <small>
                          By{" "}
                          {review.userId
                            ? `${review.userId.firstName || ""} ${review.userId.lastName || ""}`.trim()
                            : "SkyRoute Traveller"}
                        </small>

                        <small>
                          {review.airline?.name || ""}
                        </small>
                      </article>
                    ))
                  )}
                </section>
              )}
            </>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

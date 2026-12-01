import React, { useState } from 'react';
import { CheckCircle, MessageSquare, Quote, Star } from 'lucide-react';
import { IMG_HERO_CAKE } from '../../config/layoutConfig.js';
import { submitCustomerReview } from '../../services/storeSettingsService.js';
import { SafeImage } from '../shared/SafeImage.jsx';

export function CustomerReviews({
  testimonials = [],
  storeConfig,
  onShowToast,
  isFullPage = false,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [cakeOrdered, setCakeOrdered] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;
    setSubmitting(true);
    try {
      const autoApprove = Boolean(storeConfig?.moderation?.autoApproveReviews);
      await submitCustomerReview(
        {
          name: name.trim(),
          location: location.trim() || 'Lagos, Nigeria',
          rating,
          comment: comment.trim(),
          cakeOrdered: cakeOrdered.trim() || `Custom ${storeConfig?.storeName || 'IstyCakes'} Order`,
          avatar: IMG_HERO_CAKE,
        },
        autoApprove
      );
      setSubmitted(true);
      onShowToast?.(
        autoApprove
          ? 'Thank you! Your review is now live.'
          : 'Thank you! Your review has been submitted for approval.'
      );
      setTimeout(() => {
        setSubmitted(false);
        setModalOpen(false);
        setName('');
        setLocation('');
        setComment('');
        setCakeOrdered('');
        setRating(5);
      }, 1600);
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to submit review right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className={`mx-auto px-4 sm:px-6 lg:px-8 ${isFullPage ? 'py-12' : 'py-16'}`}
      style={{ maxWidth: 'var(--sf-container-max, 1280px)' }}
    >
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--sf-primary, #944552)' }}>
          Customer Love
        </span>
        <h2 className="sf-heading text-3xl sm:text-4xl" style={{ color: 'var(--sf-heading, #2b1613)' }}>
          What Our <span className="italic" style={{ color: 'var(--sf-primary, #944552)' }}>Customers Say</span>
        </h2>
        <p className="text-sm" style={{ color: 'var(--sf-body, #534344)' }}>
          Real reviews from celebratory moments crafted with care.
        </p>
      </div>

      {testimonials.length === 0 ? (
        <div className="text-center py-12 sf-card border max-w-md mx-auto p-6">
          <p className="text-sm text-[#534344]">No reviews published yet. Be the first to share your sweet experience!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((review) => (
            <div
              key={review.id}
              className="sf-card p-6 sm:p-7 border flex flex-col justify-between relative hover:shadow-lg transition-all duration-300 group hover:-translate-y-1"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3.5">
                  <SafeImage
                    src={review.avatar || IMG_HERO_CAKE}
                    alt={review.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-[#ffd9dd] shrink-0"
                  />
                  <div>
                    <h4 className="sf-heading text-base text-[#2b1613]">{review.name}</h4>
                    <div className="flex items-center gap-1 mt-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < Number(review.rating || 5) ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[#534344] leading-relaxed italic">"{review.comment}"</p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#ffd9dd]/50 flex items-center justify-between gap-2">
                <div>
                  {review.cakeOrdered && (
                    <span className="text-[11px] font-semibold text-[#944552] block">{review.cakeOrdered}</span>
                  )}
                  <span className="text-[10px] text-[#79545c]">
                    {review.location}
                    {review.date ? ` · ${review.date}` : ''}
                  </span>
                </div>
                <Quote className="w-8 h-8 text-[#ffd9dd] shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-center mt-10">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-bold px-6 py-3 rounded-full bg-white border border-[#944552] text-[#944552] hover:bg-[#fdf2f4] transition-all shadow-sm cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Leave Your Own Review</span>
        </button>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#ffd9dd] relative text-[#2b1613]">
            <h3 className="sf-heading text-2xl mb-1">Share Your Sweet Experience</h3>
            <p className="text-xs text-[#79545c] mb-5">
              We cherish every review and use your feedback to craft even better memories.
            </p>

            {submitted ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle className="w-12 h-12 text-[#1EBE5D] mx-auto" />
                <h4 className="font-bold text-[#2b1613]">Thank you for your love!</h4>
                <p className="text-xs text-[#534344]">Your review has been saved to our database.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#534344] uppercase mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chioma N."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#534344] uppercase mb-1">Location / Area</label>
                    <input
                      type="text"
                      placeholder="e.g. Lekki, Lagos"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#534344] uppercase mb-1">Cake Ordered</label>
                    <input
                      type="text"
                      placeholder="e.g. Red Velvet 8"
                      value={cakeOrdered}
                      onChange={(e) => setCakeOrdered(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#534344] uppercase mb-1">Rating</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="p-1 text-[#D4AF37] hover:scale-125 transition-transform cursor-pointer"
                      >
                        <Star className={`w-6 h-6 ${star <= rating ? 'fill-[#D4AF37]' : 'text-gray-300'}`} />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-[#944552] ml-2 tabular-nums">{rating} / 5 Stars</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#534344] uppercase mb-1">Your Review *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Tell us about the taste, design, and delivery..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#ffd9dd] rounded-xl focus:ring-2 focus:ring-[#944552] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-[#79545c] hover:bg-gray-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 text-xs font-bold sf-btn-primary shadow-md cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

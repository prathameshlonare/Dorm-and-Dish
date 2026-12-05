import {
  getRooms,
  getMess,
  createBooking,
  getBookingsForStudent,
  updateBookingStatus,
  reviewService,
} from './listingService';

describe('listingService offline demo engine', () => {
  test('getRooms filters by gender, roomType, and maxPrice', async () => {
    const rooms = await getRooms({ gender: 'boys', roomType: 'single', maxPrice: 8500 });
    expect(rooms.length).toBeGreaterThan(0);
    expect(rooms.every((r) => r.roomType === 'single')).toBe(true);
    expect(rooms.every((r) => (r.rent || r.price_per_month) <= 8500)).toBe(true);
  });

  test('getMess filters by messType and maxPrice', async () => {
    const mess = await getMess({ messType: 'veg', maxPrice: 3000 });
    expect(mess.length).toBeGreaterThan(0);
    expect(mess.every((m) => m.messType === 'veg' || m.messType === 'both')).toBe(true);
    expect(mess.every((m) => (m.price_per_month || 0) <= 3000)).toBe(true);
  });

  test('createBooking sets room bookings to pending and mess bookings to confirmed', async () => {
    const roomRes = await createBooking({ itemId: 'd1', itemType: 'room', startDate: '2026-12-10' });
    const messRes = await createBooking({ itemId: 'm1', itemType: 'mess', startDate: '2026-12-10' });

    expect(roomRes.success).toBe(true);
    expect(roomRes.booking.status).toBe('pending');
    expect(messRes.booking.status).toBe('confirmed');

    const studentBookings = await getBookingsForStudent();
    expect(studentBookings.some((b) => b.booking_id === roomRes.booking.booking_id)).toBe(true);
  });

  test('updateBookingStatus updates booking status in student list', async () => {
    const created = await createBooking({ itemId: 'd1', itemType: 'room', startDate: '2026-12-15' });
    const bookingId = created.booking.booking_id;

    await updateBookingStatus(bookingId, 'approved_by_owner');
    const updated = (await getBookingsForStudent()).find((b) => b.booking_id === bookingId);
    expect(updated.status).toBe('approved_by_owner');
  });

  test('reviewService.createReview adds review and updates summary', async () => {
    const added = await reviewService.createReview({ itemId: 'd1', rating: 5, comment: 'Clean room' });
    const res = await reviewService.getReviewsForItem('d1');

    expect(added.review_id).toMatch(/^rev-/);
    expect(res.reviews.some((r) => r.review_id === added.review_id)).toBe(true);
    expect(res.summary.total_reviews).toBeGreaterThan(0);
  });
});

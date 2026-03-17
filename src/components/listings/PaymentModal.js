import React, { useState } from 'react';
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../../components/ui/dialog";
import { CreditCard, Lock, Check, Loader2 } from 'lucide-react';
import { confirmPayment } from '../../api/listingService';
import { toast } from "sonner";
import { DatePicker } from '../ui/date-picker';

const PaymentModal = ({ isOpen, onClose, booking, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [cardNumber, setCardNumber] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvv, setCvv] = useState('');
    const [name, setName] = useState('');
    const [moveInDate, setMoveInDate] = useState(null);

    const handlePayment = async (e) => {
        e.preventDefault();
        
        if (!cardNumber || !expiry || !cvv || !name) {
            toast.error("Please fill in all card details");
            return;
        }

        setLoading(true);
        
        try {
            const result = await confirmPayment(booking.booking_id, 'card');
            toast.success("Payment successful! Your booking is confirmed.");
            onSuccess();
            handleClose();
        } catch (error) {
            toast.error(error.message || "Payment failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setCardNumber('');
        setExpiry('');
        setCvv('');
        setName('');
        setMoveInDate(null);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        Complete Payment
                    </DialogTitle>
                    <DialogDescription>
                        Booking for {booking?.itemName} - ₹{booking?.rent || '0'}/month
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handlePayment} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Move-in Date</Label>
                        <DatePicker
                            date={moveInDate}
                            onDateChange={setMoveInDate}
                            className="w-full"
                            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="name">Cardholder Name</Label>
                        <Input
                            id="name"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="cardNumber">Card Number</Label>
                        <Input
                            id="cardNumber"
                            placeholder="1234 5678 9012 3456"
                            value={cardNumber}
                            onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '').slice(0, 16);
                                setCardNumber(value.replace(/(\d{4})/g, '$1 ').trim());
                            }}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="expiry">Expiry Date</Label>
                            <Input
                                id="expiry"
                                placeholder="MM/YY"
                                value={expiry}
                                onChange={(e) => {
                                    let value = e.target.value.replace(/\D/g, '').slice(0, 4);
                                    if (value.length >= 2) {
                                        value = value.slice(0, 2) + '/' + value.slice(2);
                                    }
                                    setExpiry(value);
                                }}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cvv">CVV</Label>
                            <Input
                                id="cvv"
                                type="password"
                                placeholder="123"
                                value={cvv}
                                onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                        <Lock className="h-3 w-3" />
                        <span>Your payment information is secure (Demo Mode)</span>
                    </div>

                    <div className="bg-green-50 p-3 rounded-lg mt-4">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Total Amount:</span>
                            <span className="text-lg font-bold text-green-700">₹{booking?.rent || '0'}</span>
                        </div>
                    </div>

                    <DialogFooter className="mt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="bg-green-600 hover:bg-green-700"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <Check className="h-4 w-4 mr-2" />
                                    Pay ₹{booking?.rent || '0'}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default PaymentModal;

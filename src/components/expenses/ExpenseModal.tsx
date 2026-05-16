import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Receipt, Users, Calendar, Banknote, Sparkles, ChevronRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const groups = ['Roommates', 'Europe Trip', 'Family Plan', 'Office Splits'];
const categories = ['Food & Drink', 'Rent & Utilities', 'Entertainment', 'Travel', 'Others'];

export function ExpenseModal({ isOpen, onClose }: ExpenseModalProps) {
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      onClose();
      setStep(1);
      setAmount('');
      setDescription('');
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
          />

          {/* Modal */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[500px] bg-white rounded-[2.5rem] shadow-2xl z-[101] overflow-hidden"
          >
            {/* Header */}
            <div className="px-10 pt-10 pb-6 flex justify-between items-center bg-surface-container-lowest">
              <div>
                <h2 className="text-2xl font-bold text-on-surface">Add New Expense</h2>
                <p className="text-sm text-secondary mt-1">Step {step} of 2: {step === 1 ? 'Expense Details' : 'Split Settings'}</p>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-container-highest transition-colors"
              >
                <X className="w-5 h-5 text-on-surface" />
              </button>
            </div>

            <div className="p-10">
              <form onSubmit={handleSubmit} className="space-y-8">
                {step === 1 ? (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-secondary uppercase tracking-widest pl-1">Amount</label>
                      <div className="relative group">
                        <span className="absolute left-6 top-1/2 -translate-y-1/2 text-4xl font-bold text-primary group-focus-within:scale-110 transition-transform">$</span>
                        <input 
                          autoFocus
                          type="number"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-14 pr-8 py-6 bg-surface-container-low border-b-4 border-transparent focus:border-primary outline-none text-5xl font-bold text-on-surface transition-all placeholder:opacity-20"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-secondary uppercase tracking-widest pl-1">What was it for?</label>
                      <div className="relative">
                        <input 
                          type="text"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="e.g. Dinner at Luca's"
                          className="w-full px-6 py-4 bg-surface-container-low border border-outline-variant/30 rounded-2xl focus:border-primary outline-none font-medium"
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                          <Receipt className="w-5 h-5 text-secondary" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-secondary uppercase tracking-widest pl-1">Select Group</label>
                      <div className="grid grid-cols-2 gap-3">
                        {groups.map(group => (
                          <button
                            key={group}
                            type="button"
                            onClick={() => setSelectedGroup(group)}
                            className={cn(
                              "px-4 py-3 rounded-xl border text-sm font-bold transition-all flex items-center gap-2",
                              selectedGroup === group 
                                ? "bg-primary text-white border-primary shadow-md" 
                                : "bg-white border-outline-variant/30 text-on-surface hover:bg-surface-container-low"
                            )}
                          >
                            <Users className="w-4 h-4" />
                            {group}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-xs font-bold text-primary uppercase tracking-widest">AI Split Suggestion</span>
                        <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                      </div>
                      <p className="text-on-surface font-medium leading-relaxed">
                        Based on your history with <span className="font-bold">Roommates</span>, this should be split <span className="text-primary font-bold">equally</span> between 4 people.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <p className="text-xs font-bold text-secondary uppercase tracking-widest">Split Rule</p>
                      {['Split Equally', 'Exact Amounts', 'Percentages', 'By Shares'].map((rule, i) => (
                        <div key={rule} className={cn(
                          "flex items-center justify-between p-4 rounded-2xl border cursor-pointer hover:bg-surface-container-low transition-colors",
                          i === 0 ? "border-primary bg-primary/5" : "border-outline-variant/30"
                        )}>
                          <div className="flex items-center gap-3">
                            <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center", i === 0 ? "border-primary bg-primary" : "border-outline")}>
                              {i === 0 && <Check className="w-3 h-3 text-white" />}
                            </div>
                            <span className="font-bold text-sm text-on-surface">{rule}</span>
                          </div>
                          {i === 0 && <span className="text-[10px] bg-primary text-white px-2 py-0.5 rounded uppercase font-bold tracking-widest">Auto</span>}
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-secondary bg-surface-container p-3 rounded-xl border border-dashed border-outline-variant">
                      <Calendar className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-widest">Today, Oct 25, 2023</span>
                    </div>
                  </motion.div>
                )}

                {/* Footer Buttons */}
                <div className="flex gap-4 pt-4">
                  {step === 2 && (
                    <button 
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-8 py-4 bg-surface-container-high rounded-full font-bold text-on-surface hover:bg-surface-container-highest transition-all"
                    >
                      Back
                    </button>
                  )}
                  <button 
                    disabled={isSubmitting || !amount || !description || !selectedGroup}
                    type={step === 1 ? "button" : "submit"}
                    onClick={step === 1 ? () => setStep(2) : undefined}
                    className="flex-1 bg-primary text-white py-4 rounded-full font-bold shadow-xl shadow-primary/20 hover:opacity-90 active:scale-95 disabled:opacity-30 disabled:grayscale transition-all flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        {step === 1 ? 'Next Step' : 'Confirm Expense'}
                        <ChevronRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

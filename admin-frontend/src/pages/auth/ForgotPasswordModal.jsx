import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { authService } from '../../services/authService';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { FormField } from '../../components/forms/FormField';

export function ForgotPasswordModal({ open, onClose }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  const { showToast } = useToast();
  const [message, setMessage] = useState('');

  const onSubmit = async ({ email }) => {
    try {
      const res = await authService.forgotPassword(email);
      setMessage(res.message || 'If the account exists, reset instructions have been sent.');
      showToast('Password reset request submitted.', 'info');
      reset();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <Modal open={open} title="Reset Admin Password" onClose={() => { setMessage(''); onClose(); }} maxWidth="max-w-md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <p className="text-xs text-[#5c6b60]">
          Enter your registered admin email address. Your backend API will send password-reset instructions.
        </p>
        <FormField label="Email Address" required error={errors.email?.message}>
          <input
            type="email"
            className="hm-input"
            placeholder="owner@hasumitra.in"
            {...register('email', {
              required: 'Email address is required.',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
            })}
          />
        </FormField>
        {message && (
          <div className="rounded-xl border border-[#68A832]/40 bg-[#68A832]/10 p-3 text-xs font-medium text-[#155B35]">
            {message}
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Send Reset Link'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

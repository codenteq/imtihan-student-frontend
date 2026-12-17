'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import React, { useState } from 'react';
import { Button, Input, Label, Modal } from '@codenteq/interfeys';
import { createSubscriptionAPI } from '@/services/subscription';
import { useSWRConfig } from 'swr';

interface ICheckoutModalProps {
    open: boolean;
    setIsOpen: (value: boolean) => void;
    planReferenceCode: string | null;
}

interface ICheckoutForm {
    card_holder_name: string;
    card_number: string;
    expire_month: string;
    expire_year: string;
    cvc: string;
}

const CheckoutSchema: yup.ObjectSchema<ICheckoutForm> = yup.object().shape({
    card_holder_name: yup.string().required('Gerekli'),
    card_number: yup.string().required('Gerekli'),
    expire_month: yup.string().length(2, '2 haneli olmalıdır (01-12)').required('Gerekli'),
    expire_year: yup.string().length(4, '4 haneli olmalıdır').required('Gerekli'),
    cvc: yup.string().min(3, 'En az 3 haneli').max(4, 'En fazla 4 haneli').required('Gerekli'),
});

export default function CheckoutModal({ open, setIsOpen, planReferenceCode }: ICheckoutModalProps) {
    const {
        handleSubmit,
        register,
        formState: { errors },
        reset,
    } = useForm<ICheckoutForm>({
        resolver: yupResolver(CheckoutSchema)
    });

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const { mutate } = useSWRConfig();

    const onSubmit = (data: ICheckoutForm) => {
        if (!planReferenceCode) return;
        
        setIsLoading(true);
        const payload = {
            ...data,
            pricing_plan_reference_code: planReferenceCode,
            status: 'ACTIVE',
        };

        createSubscriptionAPI(payload)
            .then(() => {
                toast.success('Aboneliğiniz başarıyla başlatıldı!');
                setIsOpen(false);
                reset();
                mutate('/api/student/subscriptions');
            })
            .catch(err => {
                toast.error(err?.response?.data?.message || 'Ödeme sırasında bir hata oluştu');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    return (
        <>
            {open && (
                <Modal title="Abonelik Başlat" isOpen={open} setIsOpen={setIsOpen}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <h4 className="font-semibold text-lg mb-2">Ödeme Bilgileri</h4>
                        <div className="flex flex-col gap-4">
                            <div className="grid w-full items-center gap-1.5">
                                <Label htmlFor="card_holder_name">Kart Üzerindeki İsim</Label>
                                <Input
                                    className="w-full"
                                    {...register('card_holder_name')}
                                    type="text"
                                    id="card_holder_name"
                                />
                                {errors.card_holder_name?.message && (
                                    <p className="text-sm text-[#f43f5e]">
                                        {errors.card_holder_name.message}
                                    </p>
                                )}
                            </div>
                            <div className="grid w-full items-center gap-1.5">
                                <Label htmlFor="card_number">Kart Numarası</Label>
                                <Input
                                    className="w-full"
                                    {...register('card_number')}
                                    type="text"
                                    id="card_number"
                                />
                                {errors.card_number?.message && (
                                    <p className="text-sm text-[#f43f5e]">
                                        {errors.card_number.message}
                                    </p>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid w-full items-center gap-1.5">
                                    <Label htmlFor="expire_month">Ay (AA)</Label>
                                    <Input
                                        className="w-full"
                                        {...register('expire_month')}
                                        type="text"
                                        id="expire_month"
                                        placeholder="01"
                                    />
                                    {errors.expire_month?.message && (
                                        <p className="text-sm text-[#f43f5e]">
                                            {errors.expire_month.message}
                                        </p>
                                    )}
                                </div>
                                <div className="grid w-full items-center gap-1.5">
                                    <Label htmlFor="expire_year">Yıl (YYYY)</Label>
                                    <Input
                                        className="w-full"
                                        {...register('expire_year')}
                                        type="text"
                                        id="expire_year"
                                        placeholder="2026"
                                    />
                                    {errors.expire_year?.message && (
                                        <p className="text-sm text-[#f43f5e]">
                                            {errors.expire_year.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="grid w-full items-center gap-1.5">
                                <Label htmlFor="cvc">CVC</Label>
                                <Input
                                    className="w-full"
                                    {...register('cvc')}
                                    type="text"
                                    id="cvc"
                                />
                                {errors.cvc?.message && (
                                    <p className="text-sm text-[#f43f5e]">
                                        {errors.cvc.message}
                                    </p>
                                )}
                            </div>
                        </div>
                        
                        <div className="mt-6 w-full">
                            <Button
                                className="w-full"
                                isLoading={isLoading}
                                type={'submit'}>
                                Ödemeyi Tamamla ve Abone Ol
                            </Button>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
}

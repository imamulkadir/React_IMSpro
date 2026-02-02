import React, { forwardRef } from 'react';

const InvoiceTemplate = forwardRef(({ transaction, company, user }, ref) => {
    if (!transaction || !company) return null;

    const { product, supplier, customer, type, quantity, totalAmount, createdAt, _id } = transaction;
    const isPurchase = type === 'IN';
    const party = isPurchase ? supplier : customer;
    const invoiceDate = new Date(createdAt).toLocaleDateString();
    
    // Theme color from image (Slate-700 approx)
    const themeColor = 'bg-slate-600';
    const textColor = 'text-slate-600';
    const borderColor = 'border-slate-600';

    return (
        <div ref={ref} className="bg-white p-8 max-w-4xl mx-auto font-sans" id="printable-invoice">
            {/* Header Section */}
            <div className="flex justify-between items-start mb-12">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 uppercase tracking-wide mb-1 flex items-center gap-3">
                        {company.logoUrl && (
                            <img src={company.logoUrl} alt="Logo" className="h-10 object-contain" />
                        )}
                        {company.name}
                    </h1>
                    <p className="text-gray-500 text-sm tracking-widest uppercase mb-4">{company.tagline || 'YOUR COMPANY TAGLINE HERE'}</p>
                    
                    <div className="text-gray-600 text-sm space-y-0.5">
                        <p>{company.address}</p>
                        <p>{company.city}, {company.country}</p>
                        <p>{company.phone}</p>
                    </div>
                </div>

                <div className="text-right">
                    <h2 className={`text-6xl font-normal ${textColor} opacity-80 tracking-widest uppercase`}>INVOICE</h2>
                </div>
            </div>

            {/* Invoice Meta Bar */}
            <div className="flex justify-end mb-12">
                <div className={`${themeColor} text-white py-2 px-6 flex items-center gap-8 min-w-[400px] justify-between print-bg`}>
                    <span className="font-medium tracking-wide uppercase text-sm">INVOICE # {(_id || '').substring(0, 8).toUpperCase()}</span>
                    <span className="opacity-50">|</span>
                    <span className="font-medium tracking-wide uppercase text-sm">DATE: {invoiceDate}</span>
                </div>
            </div>

            {/* Bill To Section - Horizontal */}
            <div className="mb-8">
                <div className={`${themeColor} text-white inline-block py-1 px-4 mb-2 print-bg`}>
                    <span className="uppercase font-bold text-sm tracking-wide">Bill to:</span>
                </div>
                <div className="border border-gray-400 flex divide-x divide-gray-400 text-sm">
                    <div className="p-2 flex-1 min-w-0">
                        <span className="font-bold text-gray-600 block text-xs uppercase">Name</span>
                        <div className="font-bold text-gray-900 truncate" title={party?.name}>{party?.name || 'Walk-in Party'}</div>
                    </div>
                    <div className="p-2 flex-1 min-w-0">
                        <span className="font-bold text-gray-600 block text-xs uppercase">Email</span>
                        <div className="text-gray-700 truncate" title={party?.email}>{party?.email || '-'}</div>
                    </div>
                    <div className="p-2 w-32 flex-none">
                        <span className="font-bold text-gray-600 block text-xs uppercase">Phone</span>
                        <div className="text-gray-700">{party?.phone || '-'}</div>
                    </div>
                    <div className="p-2 flex-[2] min-w-0">
                        <span className="font-bold text-gray-600 block text-xs uppercase">Address</span>
                        <div className="text-gray-700 break-words leading-tight">{party?.address || '-'}</div>
                    </div>
                </div>
            </div>

            {/* Items Table */}
            <div className="mb-8">
                <table className="w-full">
                    <thead>
                        <tr className={`${themeColor} text-white print-bg`}>
                            <th className="py-3 px-4 text-center w-16 font-bold tracking-wider text-sm uppercase">S.L</th>
                            <th className="py-3 px-6 text-left font-bold tracking-wider text-sm uppercase">PD (Description)</th>
                            <th className="py-3 px-4 text-center w-24 font-bold tracking-wider text-sm uppercase">QTY</th>
                            <th className="py-3 px-6 text-right w-32 font-bold tracking-wider text-sm uppercase">PRICE / UNIT</th>
                            <th className="py-3 px-6 text-right w-32 font-bold tracking-wider text-sm uppercase">TOTAL</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-700">
                        <tr className="border-b border-gray-200">
                            <td className="py-6 px-4 text-center font-bold">01</td>
                            <td className="py-6 px-6">
                                <span className="font-bold text-gray-800">{product?.name || 'Item Name'}</span>
                                {product?.sku && <span className="text-gray-500 text-sm ml-2">- SKU: {product.sku}</span>}
                            </td>
                            <td className="py-6 px-4 text-center font-bold">{quantity}</td>
                            <td className="py-6 px-6 text-right font-medium">
                                ${(totalAmount / (quantity || 1)).toFixed(2)}
                            </td>
                            <td className="py-6 px-6 text-right font-bold">
                                ${totalAmount.toFixed(2)}
                            </td>
                        </tr>
                        {/* Empty rows for visual height */}
                        {[2, 3].map(i => (
                            <tr key={i} className="border-b border-gray-100 h-16">
                                <td className="py-6 px-4 text-center text-gray-300 font-medium"></td>
                                <td colSpan="4"></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Totals Section */}
            <div className="flex justify-end mb-12">
                <div className="w-1/3">
                    <div className="flex justify-between py-3 px-4 border-b border-gray-100">
                        <span className="font-bold text-gray-600 text-sm uppercase">Subtotal</span>
                        <span className="font-bold text-gray-800">${totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-3 px-4 border-b border-gray-100">
                        <span className="font-bold text-gray-600 text-sm uppercase">Tax Rate</span>
                        <span className="font-bold text-gray-800">0.00%</span>
                    </div>
                    <div className={`${themeColor} text-white flex justify-between py-3 px-4 mt-2 print-bg`}>
                        <span className="font-bold uppercase tracking-wider">TOTAL</span>
                        <span className="font-bold text-xl">${totalAmount.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            {/* Footer / Signature */}
            <div className="flex justify-between items-end mt-auto pt-8">
                <div className="flex-1 mr-12 bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <p className="text-gray-500 text-xs font-medium uppercase tracking-wide mb-2">Terms & Notes</p>
                    <p className="text-gray-500 text-xs leading-relaxed max-w-sm">
                        This is a system generated invoice and no signature is required.
                        Payment is due within 7 days.
                    </p>
                </div>
                
                <div className="w-64 text-center">
                    <div className="border-b-2 border-gray-300 pb-2 mb-2">
                         {/* Optional: Add a scanned signature image here if available */}
                         <p className="font-script text-2xl text-gray-600 mb-1 font-bold italic">{user?.name || 'Administrator'}</p>
                    </div>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Authorized Signature</p>
                </div>
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    @page { margin: 0; size: auto; }
                    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; }
                    #printable-invoice { 
                        width: 100%; 
                        max-width: 100%; 
                        padding: 40px; 
                        min-height: 100vh;
                        box-shadow: none;
                    }
                    .print-bg {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                }
            `}</style>
        </div>
    );
});

export default InvoiceTemplate;

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';

export default function App() {
  const [cdmsId, setCdmsId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ id: string; data: string } | null>(null);
  const [error, setError] = useState('');

  const searchAndPrint = async () => {
    if (!cdmsId) {
      alert("দয়া করে একটি আইডি দিন!");
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Call the Node.js proxy endpoint
      const response = await fetch(`/api/get_cdms?id=${encodeURIComponent(cdmsId)}`);
      const resultData = await response.json();

      if (resultData.status === "success") {
        setResult({ id: resultData.id, data: resultData.data });
        // ডাটা লোড হওয়ার পর অটোমেটিক প্রিন্ট কমান্ড
        setTimeout(() => {
          window.print();
        }, 500);
      } else {
        setError(resultData.message || "কোনো রেকর্ড পাওয়া যায়নি!");
      }
    } catch (err: any) {
      setError("সার্ভার এরর: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f4f4] p-5 font-sans">
      <style>{`
        @media print {
          body { background: white; margin: 0; padding: 0; }
          body * { visibility: hidden; }
          #printArea, #printArea * { visibility: visible; }
          #printArea {
              position: absolute;
              left: 0;
              top: 0;
              box-shadow: none;
              border: none;
              margin: 0;
              padding: 0;
              width: 100%;
          }
          .no-print { display: none !important; }
          @page { size: A4; margin: 15mm; }
        }
      `}</style>

      <div className="no-print text-center mb-5">
        <h3 className="text-xl font-bold mb-4">CDMS রেকর্ড সার্চ</h3>
        <div className="flex justify-center gap-2">
          <input 
            type="text" 
            value={cdmsId}
            onChange={(e) => setCdmsId(e.target.value)}
            placeholder="আইডি বা নম্বর দিন" 
            className="p-2.5 w-[250px] border border-[#ccc] rounded focus:outline-none focus:border-blue-500"
          />
          <button 
            onClick={searchAndPrint} 
            disabled={loading}
            className="px-5 py-2.5 bg-[#007bff] text-white rounded border-none cursor-pointer hover:bg-blue-700 disabled:bg-blue-400"
          >
            {loading ? "খোঁজা হচ্ছে..." : "সার্চ করুন"}
          </button>
        </div>
        {error && <p className="text-red-500 mt-2">{error}</p>}
      </div>

      <div id="printArea" className="w-[210mm] min-h-[297mm] mx-auto bg-white p-10 shadow-[0_0_10px_rgba(0,0,0,0.1)] border border-[#ddd] box-border">
        {result ? (
          <div id="resultContent">
            <div className="text-center border-b-2 border-black pb-2.5 mb-5">
              <h2 className="text-2xl font-bold m-0">বাংলাদেশ পুলিশ - CDMS রেকর্ড</h2>
            </div>
            <p className="mb-2"><strong>আইডি:</strong> <span>{result.id}</span></p>
            <p className="mb-2"><strong>বিস্তারিত তথ্য:</strong></p>
            <div className="mt-2.5 p-[15px] bg-[#f9f9f9] border border-[#eee] whitespace-pre-wrap break-words">
              {result.data}
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-500 mt-[50px]">সার্চ রেজাল্ট এখানে প্রদর্শিত হবে...</p>
        )}
      </div>
    </div>
  );
}

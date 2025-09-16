import { useState, useEffect } from 'react';
import type { BloodData } from '../types/bloodData';

interface BloodDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  bloodData: BloodData | null;
  onEdit: (bloodData: BloodData) => void; // New prop
  onDelete: (id: string) => void; // New prop
}

export const BloodDataModal: React.FC<BloodDataModalProps> = ({ isOpen, onClose, bloodData, onEdit, onDelete }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [bloodData]);

  if (!isOpen || !bloodData) return null;

  const hasImages = bloodData.image_path && bloodData.image_path.length > 0;

  const nextImage = () => {
    if (hasImages) {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % bloodData.image_path!.length);
    }
  };

  const prevImage = () => {
    if (hasImages) {
      setCurrentImageIndex((prevIndex) => (prevIndex - 1 + bloodData.image_path!.length) % bloodData.image_path!.length);
    }
  };

  const selectImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderDetail = (label: string, value: string | number | undefined) => (
    <div className="bg-gray-50 rounded-lg p-4">
      <h3 className="font-medium text-gray-900 mb-1">{label}</h3>
      <p className="text-2xl font-bold text-gray-900">{value ?? 'N/A'}</p>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-lg flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
        <div className="sticky top-0 bg-white z-10 flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Kan Tahlili Detayları - {formatDate(bloodData.date)}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {hasImages ? (
          <div className="p-4 bg-gray-100">
            <div className="relative w-full h-96 bg-gray-200 rounded-lg overflow-hidden shadow-inner">
              <img
                src={`http://localhost:3001${bloodData.image_path![currentImageIndex]}`}
                alt={`Image ${currentImageIndex + 1}`}
                className="w-full h-full object-contain"
              />
              <button
                onClick={prevImage}
                className="absolute top-1/2 left-3 transform -translate-y-1/2 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition-colors focus:outline-none"
              >
                &#10094;
              </button>
              <button
                onClick={nextImage}
                className="absolute top-1/2 right-3 transform -translate-y-1/2 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition-colors focus:outline-none"
              >
                &#10095;
              </button>
            </div>
            <div className="flex justify-center mt-4 space-x-2 overflow-x-auto p-2">
              {bloodData.image_path!.map((image, index) => (
                <img
                  key={index}
                  src={`http://localhost:3001${image}`}
                  alt={`Thumbnail ${index + 1}`}
                  onClick={() => selectImage(index)}
                  className={`w-16 h-16 object-cover rounded-md cursor-pointer border-2 ${currentImageIndex === index ? 'border-blue-500' : 'border-transparent'}`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="p-6 text-center bg-gray-50">
            <p className="text-gray-500">Görsel bulunmamaktadır.</p>
          </div>
        )}

        <div className="p-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-2 border-b pb-2">Tam Kan Sayımı</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {renderDetail('tam_kan_sayimi', bloodData.tam_kan_sayimi)}
                {renderDetail('RBC', bloodData.rbc)}
                {renderDetail('HGB', bloodData.hgb)}
                {renderDetail('HCT', bloodData.hct)}
                {renderDetail('MCV', bloodData.mcv)}
                {renderDetail('MCH', bloodData.mch)}
                {renderDetail('MCHC', bloodData.mchc)}
                {renderDetail('RDW-CV', bloodData.rdw_cv)}
                {renderDetail('RDW-SD', bloodData.rdw_sd)}
                {renderDetail('PLT', bloodData.plt)}
                {renderDetail('MPV', bloodData.mpv)}
                {renderDetail('PCT', bloodData.pct)}
                {renderDetail('PDW', bloodData.pdw)}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-2 border-b pb-2">Beyaz Küre Diferansiyel Sayımı (%)</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {renderDetail('NEUT%', bloodData.neut_percent)}
                {renderDetail('LYMPH%', bloodData.lymph_percent)}
                {renderDetail('MONO%', bloodData.mono_percent)}
                {renderDetail('EO%', bloodData.eo_percent)}
                {renderDetail('BASO%', bloodData.baso_percent)}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-2 border-b pb-2">Beyaz Küre Diferansiyel Sayımı (Mutlak)</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {renderDetail('NEUT#', bloodData.neut_abs)}
                {renderDetail('LYMPH#', bloodData.lymph_abs)}
                {renderDetail('MONO#', bloodData.mono_abs)}
                {renderDetail('EO#', bloodData.eo_abs)}
                {renderDetail('BASO#', bloodData.baso_abs)}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-2 border-b pb-2">Diğer Parametreler</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {renderDetail('IG#', bloodData.ig_abs)}
                {renderDetail('IG%', bloodData.ig_percent)}
                {renderDetail('NRBC%', bloodData.nrbc_percent)}
                {renderDetail('NRBC#', bloodData.nrbc_abs)}
                {renderDetail('P-LCR', bloodData.p_lcr)}
                {renderDetail('PLCC', bloodData.plcc)}
                {renderDetail('Sedimentasyon', bloodData.sedimentasyon)}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-2 border-b pb-2">Sonuç</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderDetail('Tam Kan Yayma', bloodData.tam_kan_yayma)}
                {renderDetail('Problem', bloodData.problem)}
                {renderDetail('Solution', bloodData.solution)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={() => onEdit(bloodData)}
            className="px-4 py-2 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg font-medium transition-colors"
          >
            Düzenle
          </button>
          <button
            onClick={() => {
              if (window.confirm('Bu kaydı silmek istediğinizden emin misiniz?')) {
                onDelete(bloodData.id);
              }
            }}
            className="px-4 py-2 text-red-600 bg-red-100 hover:bg-red-200 rounded-lg font-medium transition-colors"
          >
            Sil
          </button>
          <button onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition-colors">
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
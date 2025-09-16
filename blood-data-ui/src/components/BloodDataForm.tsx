import { useState, useEffect } from 'react';
import type { BloodData, BloodDataFormData } from '../types/bloodData';

interface BloodDataFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: FormData) => void; // For new entries
  editingBloodData: BloodData | null; // For editing existing entries
}

const initialFormData: BloodDataFormData = {
  date: new Date().toISOString().split('T')[0],
  tam_kan_sayimi: '',
  rbc: '',
  hgb: '',
  hct: '',
  mcv: '',
  mch: '',
  mchc: '',
  rdw_cv: '',
  rdw_sd: '',
  plt: '',
  mpv: '',
  pct: '',
  pdw: '',
  neut_percent: '',
  lymph_percent: '',
  mono_percent: '',
  eo_percent: '',
  baso_percent: '',
  neut_abs: '',
  lymph_abs: '',
  mono_abs: '',
  eo_abs: '',
  baso_abs: '',
  ig_abs: '',
  ig_percent: '',
  nrbc_percent: '',
  nrbc_abs: '',
  p_lcr: '',
  plcc: '',
  sedimentasyon: '',
  tam_kan_yayma: '',
  problem: '',
  solution: '',
  image_path: null,
};

export const BloodDataForm: React.FC<BloodDataFormProps> = ({ isOpen, onClose, onSave, editingBloodData }) => {
  const [formData, setFormData] = useState<BloodDataFormData>(initialFormData);

  useEffect(() => {
    if (editingBloodData) {
      const newFormData: BloodDataFormData = {
        date: editingBloodData.date || '',
        tam_kan_sayimi: editingBloodData.tam_kan_sayimi || '',
        rbc: editingBloodData.rbc?.toString() || '',
        hgb: editingBloodData.hgb?.toString() || '',
        hct: editingBloodData.hct?.toString() || '',
        mcv: editingBloodData.mcv?.toString() || '',
        mch: editingBloodData.mch?.toString() || '',
        mchc: editingBloodData.mchc?.toString() || '',
        rdw_cv: editingBloodData.rdw_cv?.toString() || '',
        rdw_sd: editingBloodData.rdw_sd?.toString() || '',
        plt: editingBloodData.plt?.toString() || '',
        mpv: editingBloodData.mpv?.toString() || '',
        pct: editingBloodData.pct?.toString() || '',
        pdw: editingBloodData.pdw?.toString() || '',
        neut_percent: editingBloodData.neut_percent?.toString() || '',
        lymph_percent: editingBloodData.lymph_percent?.toString() || '',
        mono_percent: editingBloodData.mono_percent?.toString() || '',
        eo_percent: editingBloodData.eo_percent?.toString() || '',
        baso_percent: editingBloodData.baso_percent?.toString() || '',
        neut_abs: editingBloodData.neut_abs?.toString() || '',
        lymph_abs: editingBloodData.lymph_abs?.toString() || '',
        mono_abs: editingBloodData.mono_abs?.toString() || '',
        eo_abs: editingBloodData.eo_abs?.toString() || '',
        baso_abs: editingBloodData.baso_abs?.toString() || '',
        ig_abs: editingBloodData.ig_abs?.toString() || '',
        ig_percent: editingBloodData.ig_percent?.toString() || '',
        nrbc_percent: editingBloodData.nrbc_percent?.toString() || '',
        nrbc_abs: editingBloodData.nrbc_abs?.toString() || '',
        p_lcr: editingBloodData.p_lcr?.toString() || '',
        plcc: editingBloodData.plcc?.toString() || '',
        sedimentasyon: editingBloodData.sedimentasyon?.toString() || '',
        tam_kan_yayma: editingBloodData.tam_kan_yayma || '',
        problem: editingBloodData.problem || '',
        solution: editingBloodData.solution || '',
        image_path: null, // Files cannot be pre-filled for security reasons
      };
      setFormData(newFormData);
    } else {
      setFormData(initialFormData);
    }
  }, [editingBloodData, isOpen]); // Reset form when modal opens or editing data changes

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'file') {
      const files = (e.target as HTMLInputElement).files;
      setFormData(prev => ({ ...prev, [name]: files }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();

    // Append all text fields
    Object.entries(formData).forEach(([key, value]) => {
      if (key !== 'image_path' && value !== null) {
        data.append(key, value as string);
      }
    });

    // Append all files
    if (formData.image_path) {
      Array.from(formData.image_path).forEach(file => {
        data.append('image_path', file);
      });
    }

    // If editing, append the ID
    if (editingBloodData?.id) {
      data.append('id', editingBloodData.id);
    }

    onSave(data);
    onClose();
    setFormData(initialFormData);
  };

  if (!isOpen) return null;

  const renderInput = (name: keyof Omit<BloodDataFormData, 'image_path'>, label: string, type = 'text') => (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        value={formData[name] as string}
        onChange={handleInputChange}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-lg flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {editingBloodData ? 'Kan Tahlili Verisini Düzenle' : 'Yeni Kan Tahlili Verisi Ekle'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-3">{renderInput('date', 'Tarih *', 'date')}</div>
            
            <div className="md:col-span-3">
              <h3 className="text-lg font-medium text-gray-800 mb-2 border-b pb-2">Tam Kan Sayımı</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {renderInput('tam_kan_sayimi', 'Tam Kan Sayımı')}
                {renderInput('rbc', 'RBC', 'number')}
                {renderInput('hgb', 'HGB', 'number')}
                {renderInput('hct', 'HCT', 'number')}
                {renderInput('mcv', 'MCV', 'number')}
                {renderInput('mch', 'MCH', 'number')}
                {renderInput('mchc', 'MCHC', 'number')}
                {renderInput('rdw_cv', 'RDW-CV', 'number')}
                {renderInput('rdw_sd', 'RDW-SD', 'number')}
                {renderInput('plt', 'PLT', 'number')}
                {renderInput('mpv', 'MPV', 'number')}
                {renderInput('pct', 'PCT', 'number')}
                {renderInput('pdw', 'PDW', 'number')}
              </div>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-lg font-medium text-gray-800 mb-2 border-b pb-2">Beyaz Küre Diferansiyel Sayımı (%)</h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {renderInput('neut_percent', 'NEUT%', 'number')}
                {renderInput('lymph_percent', 'LYMPH%', 'number')}
                {renderInput('mono_percent', 'MONO%', 'number')}
                {renderInput('eo_percent', 'EO%', 'number')}
                {renderInput('baso_percent', 'BASO%', 'number')}
              </div>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-lg font-medium text-gray-800 mb-2 border-b pb-2">Beyaz Küre Diferansiyel Sayımı (Mutlak)</h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {renderInput('neut_abs', 'NEUT#', 'number')}
                {renderInput('lymph_abs', 'LYMPH#', 'number')}
                {renderInput('mono_abs', 'MONO#', 'number')}
                {renderInput('eo_abs', 'EO#', 'number')}
                {renderInput('baso_abs', 'BASO#', 'number')}
              </div>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-lg font-medium text-gray-800 mb-2 border-b pb-2">Diğer Parametreler</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {renderInput('ig_abs', 'IG#', 'number')}
                {renderInput('ig_percent', 'IG%', 'number')}
                {renderInput('nrbc_percent', 'NRBC%', 'number')}
                {renderInput('nrbc_abs', 'NRBC#', 'number')}
                {renderInput('p_lcr', 'P-LCR', 'number')}
                {renderInput('plcc', 'PLCC', 'number')}
                {renderInput('sedimentasyon', 'Sedimentasyon', 'number')}
              </div>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-lg font-medium text-gray-800 mb-2 border-b pb-2">Sonuç</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderInput('tam_kan_yayma', 'Tam Kan Yayma')}
                {renderInput('problem', 'Problem')}
                {renderInput('solution', 'Solution')}
                <div>
                  <label htmlFor="image_path" className="block text-sm font-medium text-gray-700 mb-1">
                    Image Path
                  </label>
                  <input
                    type="file"
                    id="image_path"
                    name="image_path"
                    multiple
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {editingBloodData?.image_path && editingBloodData.image_path.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600 mb-1">Mevcut Görseller:</p>
                      <ul className="list-disc list-inside text-xs text-gray-500">
                        {editingBloodData.image_path.map((path, i) => (
                          <li key={i}>{path.split('/').pop()}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {formData.image_path && Array.from(formData.image_path).map((file, i) => (
                    <p key={i} className="text-xs text-gray-500 mt-1">{file.name}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition-colors">
              İptal
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
              {editingBloodData ? 'Güncelle' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

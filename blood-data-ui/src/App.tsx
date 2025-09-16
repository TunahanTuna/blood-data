import { useState, useEffect } from 'react';
import { BloodDataGrid } from './components/BloodDataGrid';
import { BloodDataModal } from './components/BloodDataModal';
import { BloodDataForm } from './components/BloodDataForm';
import type { BloodData } from './types/bloodData';

export default function App() {
  const [bloodData, setBloodData] = useState<BloodData[]>([]);
  const [selectedBloodData, setSelectedBloodData] = useState<BloodData | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingBloodData, setEditingBloodData] = useState<BloodData | null>(null); // New state for editing

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/blood-data');
        const data = await response.json();
        setBloodData(data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  const handleRowClick = (data: BloodData) => {
    setSelectedBloodData(data);
    setIsDetailModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingBloodData(null); // Ensure form is for new entry
    setIsFormModalOpen(true);
  };

  const handleEdit = (data: BloodData) => { // New handler for editing
    setEditingBloodData(data);
    setIsFormModalOpen(true);
    setIsDetailModalOpen(false); // Close detail modal if open
  };

  const handleSaveNewData = async (formData: FormData) => {
    try {
      const response = await fetch('http://localhost:3001/api/blood-data', {
        method: 'POST',
        body: formData,
      });
      const savedData = await response.json();
      setBloodData(prev => [savedData, ...prev]);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const handleUpdateData = async (id: string, formData: FormData) => {
    try {
      const response = await fetch(`http://localhost:3001/api/blood-data/${id}`, {
        method: 'PUT',
        body: formData,
      });
      const updatedData = await response.json();
      setBloodData(prev => prev.map(item => (item.id === id ? updatedData : item)));
    } catch (error) {
      console.error('Error updating data:', error);
    }
  };

  const handleDeleteData = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/blood-data/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setBloodData(prev => prev.filter(item => item.id !== id));
        closeDetailModal(); // Close modal if the deleted item was open
      } else {
        console.error('Error deleting data:', await response.text());
      }
    } catch (error) {
      console.error('Error deleting data:', error);
    }
  };

  const closeDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedBloodData(null);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingBloodData(null); // Clear editing state
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <BloodDataGrid
          data={bloodData}
          onRowClick={handleRowClick}
          onAddNew={handleAddNew}
          onDelete={handleDeleteData} // Pass delete handler to grid
        />
        
        <BloodDataModal
          isOpen={isDetailModalOpen}
          onClose={closeDetailModal}
          bloodData={selectedBloodData}
          onEdit={handleEdit} // Pass edit handler to modal
          onDelete={handleDeleteData} // Pass delete handler to modal
        />
        
        <BloodDataForm
          isOpen={isFormModalOpen}
          onClose={closeFormModal}
          onSave={editingBloodData ? (data) => handleUpdateData(editingBloodData.id, data) : handleSaveNewData} // Conditional save
          editingBloodData={editingBloodData} // Pass data for editing
        />
      </div>
    </div>
  );
}

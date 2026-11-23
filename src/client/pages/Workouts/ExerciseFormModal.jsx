import React, { useState, useEffect } from 'react';
import { X, Upload, RotateCw, Image as ImageIcon, Video, Dumbbell, Shield, Check } from 'lucide-react';
import api from '@/common/utils/api';
import { useAlert } from '@/context/AlertContext';

export const ExerciseFormModal = ({
    isOpen,
    onClose,
    onSave,
    isSubmitting,
    initialData,
    filterOptions
}) => {
    const { showAlert } = useAlert();

    const [form, setForm] = useState({
        exerciseName: '',
        exerciseCode: '',
        description: '',
        muscleGroup: 'Chest',
        secondaryMuscleGroups: '',
        equipment: 'Barbell',
        exerciseType: 'Strength',
        difficultyLevel: 'intermediate',
        instructions: '',
        imageUrl: '',
        videoUrl: ''
    });

    const [uploadingImage, setUploadingImage] = useState(false);

    useEffect(() => {
        if (initialData) {
            setForm({
                exerciseName: initialData.exerciseName || '',
                exerciseCode: initialData.exerciseCode || '',
                description: initialData.description || '',
                muscleGroup: initialData.muscleGroup || 'Chest',
                secondaryMuscleGroups: Array.isArray(initialData.secondaryMuscleGroups) 
                    ? initialData.secondaryMuscleGroups.join(', ') 
                    : initialData.secondaryMuscleGroups || '',
                equipment: initialData.equipment || 'Barbell',
                exerciseType: initialData.exerciseType || 'Strength',
                difficultyLevel: initialData.difficultyLevel || 'intermediate',
                instructions: initialData.instructions || '',
                imageUrl: initialData.imageUrl || '',
                videoUrl: initialData.videoUrl || ''
            });
        } else {
            setForm({
                exerciseName: '',
                exerciseCode: '',
                description: '',
                muscleGroup: 'Chest',
                secondaryMuscleGroups: '',
                equipment: 'Barbell',
                exerciseType: 'Strength',
                difficultyLevel: 'intermediate',
                instructions: '',
                imageUrl: '',
                videoUrl: ''
            });
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    // Handle Image Upload using Endpoint 8: POST /upload
    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingImage(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (res && (res.url || res.data?.url)) {
                const url = res.url || res.data.url;
                setForm(prev => ({ ...prev, imageUrl: url }));
                showAlert?.('Exercise photo uploaded successfully', 'success');
            } else {
                showAlert?.('Failed to get uploaded image URL', 'error');
            }
        } catch (err) {
            // Demo fallback with local preview URL
            const localPreview = URL.createObjectURL(file);
            setForm(prev => ({ ...prev, imageUrl: localPreview }));
            showAlert?.('Image attached (local preview)', 'info');
        } finally {
            setUploadingImage(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.exerciseName.trim()) {
            showAlert?.('Please enter an exercise name', 'error');
            return;
        }

        const payload = {
            ...form,
            secondaryMuscleGroups: form.secondaryMuscleGroups 
                ? form.secondaryMuscleGroups.split(',').map(s => s.trim()).filter(Boolean)
                : []
        };

        onSave(payload);
    };

    return (
        <div 
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 select-none animate-fade-in"
        >
            <div 
                onClick={e => e.stopPropagation()}
                className="bg-white dark:bg-[#121622] rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 dark:border-white/10"
            >
                {/* Modal Header */}
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-white/10">
                    <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {initialData ? 'Edit Exercise' : 'Add New Exercise'}
                        </h3>
                        <p className="text-xs text-slate-400">
                            Configure exercise details, equipment and target muscle groups
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Modal Form Scrollable Body */}
                <form id="exercise-form" onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 flex-1">
                    
                    {/* Row 1: Exercise Name & Code */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2 flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Exercise Name <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={form.exerciseName}
                                onChange={e => setForm(prev => ({ ...prev, exerciseName: e.target.value }))}
                                placeholder="e.g. Barbell Bench Press"
                                className="h-8.5 px-3 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Exercise Code
                            </label>
                            <input
                                type="text"
                                value={form.exerciseCode}
                                onChange={e => setForm(prev => ({ ...prev, exerciseCode: e.target.value }))}
                                placeholder="e.g. EX-001"
                                className="h-8.5 px-3 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                            />
                        </div>
                    </div>

                    {/* Row 2: Muscle Group & Secondary Muscle Groups */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Primary Muscle Group <span className="text-rose-500">*</span>
                            </label>
                            <select
                                value={form.muscleGroup}
                                onChange={e => setForm(prev => ({ ...prev, muscleGroup: e.target.value }))}
                                className="h-8.5 px-2.5 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                            >
                                {(filterOptions?.muscleGroups || ['Chest', 'Back', 'Quadriceps', 'Shoulders', 'Biceps', 'Core', 'Triceps']).map(mg => (
                                    <option key={mg} value={mg}>{mg}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Secondary Muscle Groups
                            </label>
                            <input
                                type="text"
                                value={form.secondaryMuscleGroups}
                                onChange={e => setForm(prev => ({ ...prev, secondaryMuscleGroups: e.target.value }))}
                                placeholder="Comma separated, e.g. Triceps, Deltoids"
                                className="h-8.5 px-3 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                            />
                        </div>
                    </div>

                    {/* Row 3: Equipment, Type & Difficulty */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Equipment <span className="text-rose-500">*</span>
                            </label>
                            <select
                                value={form.equipment}
                                onChange={e => setForm(prev => ({ ...prev, equipment: e.target.value }))}
                                className="h-8.5 px-2.5 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                            >
                                {(filterOptions?.equipment || ['Barbell', 'Bodyweight', 'Cable Machine', 'Dumbbells', 'Machine']).map(eq => (
                                    <option key={eq} value={eq}>{eq}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Exercise Type <span className="text-rose-500">*</span>
                            </label>
                            <select
                                value={form.exerciseType}
                                onChange={e => setForm(prev => ({ ...prev, exerciseType: e.target.value }))}
                                className="h-8.5 px-2.5 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                            >
                                {(filterOptions?.exerciseTypes || ['Strength', 'Cardio', 'Core', 'Flexibility']).map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Difficulty Level <span className="text-rose-500">*</span>
                            </label>
                            <select
                                value={form.difficultyLevel}
                                onChange={e => setForm(prev => ({ ...prev, difficultyLevel: e.target.value }))}
                                className="h-8.5 px-2.5 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer capitalize"
                            >
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>
                    </div>

                    {/* Row 4: Description */}
                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Description
                        </label>
                        <textarea
                            rows={2}
                            value={form.description}
                            onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Brief summary of the exercise and primary benefits..."
                            className="p-2.5 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 resize-none"
                        />
                    </div>

                    {/* Row 5: Instructions */}
                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Execution Instructions
                        </label>
                        <textarea
                            rows={3}
                            value={form.instructions}
                            onChange={e => setForm(prev => ({ ...prev, instructions: e.target.value }))}
                            placeholder="Step-by-step guidance on form, breathing, and technique..."
                            className="p-2.5 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 resize-none"
                        />
                    </div>

                    {/* Row 6: Image Uploader & Video URL */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {/* Image picker */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Exercise Image
                            </label>
                            <div className="flex items-center gap-2">
                                <label className="h-8.5 px-3 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer">
                                    <Upload className={`w-3.5 h-3.5 ${uploadingImage ? 'animate-bounce' : ''}`} />
                                    <span>{uploadingImage ? 'Uploading...' : 'Choose file'}</span>
                                    <input 
                                        type="file" 
                                        accept="image/*" 
                                        onChange={handleImageUpload} 
                                        className="hidden" 
                                    />
                                </label>
                                {form.imageUrl && (
                                    <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold truncate">
                                        <Check className="w-3.5 h-3.5" />
                                        <span className="truncate max-w-[120px]">Image ready</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Video URL */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Video URL (YouTube / MP4)
                            </label>
                            <input
                                type="url"
                                value={form.videoUrl}
                                onChange={e => setForm(prev => ({ ...prev, videoUrl: e.target.value }))}
                                placeholder="https://youtu.be/..."
                                className="h-8.5 px-3 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500"
                            />
                        </div>
                    </div>

                </form>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-2.5 px-5 py-3 border-t border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] rounded-b-2xl">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-1.5 rounded-lg border border-slate-300 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="exercise-form"
                        disabled={isSubmitting}
                        className="px-4 py-1.5 rounded-lg bg-linear-to-r from-orange-500 to-amber-500 text-white text-xs font-bold shadow-xs hover:opacity-95 active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                        {isSubmitting && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                        <span>{initialData ? 'Update Exercise' : 'Save Exercise'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};


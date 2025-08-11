import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Dumbbell, Plus, Play, Pause, Square, Clock, Target, TrendingUp, Calendar, Edit2, Trash2, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { createWorkout, getWorkouts, updateWorkout, deleteWorkout, startWorkout, completeWorkout } from '../api/workouts';

const CustomWorkoutsPage = () => {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [currentExercise, setCurrentExercise] = useState(0);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'strength',
    difficulty: 'intermediate',
    estimatedDuration: 45,
    exercises: [],
    warmup: '',
    cooldown: '',
    tags: []
  });

  const exerciseLibrary = [
    { name: 'Push-ups', category: 'bodyweight', muscleGroups: ['chest', 'triceps', 'shoulders'], equipment: 'none' },
    { name: 'Pull-ups', category: 'bodyweight', muscleGroups: ['back', 'biceps'], equipment: 'pull-up bar' },
    { name: 'Squats', category: 'bodyweight', muscleGroups: ['legs', 'glutes'], equipment: 'none' },
    { name: 'Lunges', category: 'bodyweight', muscleGroups: ['legs', 'glutes'], equipment: 'none' },
    { name: 'Plank', category: 'bodyweight', muscleGroups: ['core'], equipment: 'none' },
    { name: 'Bench Press', category: 'strength', muscleGroups: ['chest', 'triceps'], equipment: 'barbell' },
    { name: 'Deadlift', category: 'strength', muscleGroups: ['back', 'legs'], equipment: 'barbell' },
    { name: 'Overhead Press', category: 'strength', muscleGroups: ['shoulders', 'triceps'], equipment: 'barbell' },
    { name: 'Bicep Curls', category: 'strength', muscleGroups: ['biceps'], equipment: 'dumbbells' },
    { name: 'Tricep Dips', category: 'bodyweight', muscleGroups: ['triceps'], equipment: 'dip bars' },
    { name: 'Running', category: 'cardio', muscleGroups: ['legs'], equipment: 'none' },
    { name: 'Cycling', category: 'cardio', muscleGroups: ['legs'], equipment: 'bike' },
    { name: 'Jump Rope', category: 'cardio', muscleGroups: ['legs'], equipment: 'jump rope' }
  ];

  const workoutTemplates = [
    {
      title: 'Full Body Strength',
      description: 'Complete full body workout for strength building',
      type: 'strength',
      difficulty: 'intermediate',
      estimatedDuration: 60,
      exercises: [
        { name: 'Squats', sets: 3, reps: 12, weight: 0, restTime: 90 },
        { name: 'Push-ups', sets: 3, reps: 10, weight: 0, restTime: 60 },
        { name: 'Deadlift', sets: 3, reps: 8, weight: 0, restTime: 120 },
        { name: 'Pull-ups', sets: 3, reps: 8, weight: 0, restTime: 90 },
        { name: 'Plank', sets: 3, reps: 1, duration: 60, restTime: 60 }
      ]
    },
    {
      title: 'Upper Body Focus',
      description: 'Target chest, back, shoulders, and arms',
      type: 'strength',
      difficulty: 'intermediate',
      estimatedDuration: 45,
      exercises: [
        { name: 'Bench Press', sets: 4, reps: 8, weight: 0, restTime: 120 },
        { name: 'Pull-ups', sets: 3, reps: 8, weight: 0, restTime: 90 },
        { name: 'Overhead Press', sets: 3, reps: 10, weight: 0, restTime: 90 },
        { name: 'Bicep Curls', sets: 3, reps: 12, weight: 0, restTime: 60 },
        { name: 'Tricep Dips', sets: 3, reps: 10, weight: 0, restTime: 60 }
      ]
    },
    {
      title: 'Cardio Blast',
      description: 'High-intensity cardio workout',
      type: 'cardio',
      difficulty: 'advanced',
      estimatedDuration: 30,
      exercises: [
        { name: 'Running', sets: 1, duration: 20, restTime: 0 },
        { name: 'Jump Rope', sets: 3, duration: 5, restTime: 60 },
        { name: 'Burpees', sets: 3, reps: 15, weight: 0, restTime: 60 }
      ]
    }
  ];

  useEffect(() => {
    fetchWorkouts();
  }, []);

  const fetchWorkouts = async () => {
    try {
      const response = await getWorkouts();
      setWorkouts(Array.isArray(response) ? response : response.workouts || []);
    } catch (error) {
      setWorkouts([]);
      toast.error('Failed to fetch workouts');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createWorkout(formData);
      setFormData({
        title: '',
        description: '',
        type: 'strength',
        difficulty: 'intermediate',
        estimatedDuration: 45,
        exercises: [],
        warmup: '',
        cooldown: '',
        tags: []
      });
      setShowForm(false);
      fetchWorkouts();
      toast.success('Workout created successfully!');
    } catch (error) {
      toast.error('Failed to create workout');
    } finally {
      setLoading(false);
    }
  };

  const addExercise = () => {
    setFormData({
      ...formData,
      exercises: [...formData.exercises, {
        name: '',
        sets: 3,
        reps: 10,
        weight: 0,
        duration: 0,
        restTime: 60,
        notes: ''
      }]
    });
  };

  const removeExercise = (index) => {
    const newExercises = formData.exercises.filter((_, i) => i !== index);
    setFormData({ ...formData, exercises: newExercises });
  };

  const updateExercise = (index, field, value) => {
    const newExercises = [...formData.exercises];
    newExercises[index] = { ...newExercises[index], [field]: value };
    setFormData({ ...formData, exercises: newExercises });
  };

  const applyTemplate = (template) => {
    setFormData({
      ...formData,
      title: template.title,
      description: template.description,
      type: template.type,
      difficulty: template.difficulty,
      estimatedDuration: template.estimatedDuration,
      exercises: template.exercises
    });
    setShowForm(true);
  };

  const startWorkoutSession = async (workout) => {
    try {
      const response = await startWorkout(workout._id);
      setActiveWorkout({ ...workout, ...response.data });
      setCurrentExercise(0);
      toast.success('Workout started!');
    } catch (error) {
      toast.error('Failed to start workout');
    }
  };

  const completeExercise = async () => {
    if (!activeWorkout) return;
    
    const updatedExercises = [...activeWorkout.exercises];
    updatedExercises[currentExercise].completed = true;
    
    setActiveWorkout({
      ...activeWorkout,
      exercises: updatedExercises
    });

    if (currentExercise < activeWorkout.exercises.length - 1) {
      setCurrentExercise(currentExercise + 1);
    } else {
      // Workout completed
      try {
        await completeWorkout(activeWorkout._id, {
          actualDuration: Math.floor((Date.now() - activeWorkout.startedAt) / 1000 / 60),
          exercises: updatedExercises
        });
        setActiveWorkout(null);
        setCurrentExercise(0);
        fetchWorkouts();
        toast.success('Workout completed! Great job!');
      } catch (error) {
        toast.error('Failed to complete workout');
      }
    }
  };

  const getWorkoutTypeColor = (type) => {
    switch (type) {
      case 'strength': return 'bg-blue-100 text-blue-800';
      case 'cardio': return 'bg-green-100 text-green-800';
      case 'flexibility': return 'bg-purple-100 text-purple-800';
      case 'hiit': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Custom Workouts</h1>
          <p className="text-gray-600">Create and manage your personalized workout routines</p>
        </div>

        {/* Active Workout Session */}
        {activeWorkout && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Active Workout: {activeWorkout.title}</h2>
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-gray-500" />
                <span className="text-gray-600">
                  {Math.floor((Date.now() - activeWorkout.startedAt) / 1000 / 60)} min
                </span>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Progress</span>
                <span>{currentExercise + 1} / {activeWorkout.exercises.length}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentExercise + 1) / activeWorkout.exercises.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {activeWorkout.exercises[currentExercise] && (
              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <h3 className="font-medium text-gray-900 mb-2">
                  Current: {activeWorkout.exercises[currentExercise].name}
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Sets:</span> {activeWorkout.exercises[currentExercise].sets}
                  </div>
                  <div>
                    <span className="text-gray-600">Reps:</span> {activeWorkout.exercises[currentExercise].reps}
                  </div>
                  {activeWorkout.exercises[currentExercise].weight > 0 && (
                    <div>
                      <span className="text-gray-600">Weight:</span> {activeWorkout.exercises[currentExercise].weight}kg
                    </div>
                  )}
                  <div>
                    <span className="text-gray-600">Rest:</span> {activeWorkout.exercises[currentExercise].restTime}s
                  </div>
                </div>
                <button
                  onClick={completeExercise}
                  className="btn btn-primary mt-3"
                >
                  Complete Exercise
                </button>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Workout Templates */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Workout Templates</h2>
              <div className="space-y-3">
                {workoutTemplates.map((template, index) => (
                  <div
                    key={index}
                    className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 hover:bg-blue-50 transition-colors"
                    onClick={() => applyTemplate(template)}
                  >
                    <h3 className="font-medium text-gray-900">{template.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                    <div className="flex items-center space-x-2 text-xs">
                      <span className={`px-2 py-1 rounded ${getWorkoutTypeColor(template.type)}`}>
                        {template.type}
                      </span>
                      <span className={`px-2 py-1 rounded ${getDifficultyColor(template.difficulty)}`}>
                        {template.difficulty}
                      </span>
                      <span className="text-gray-500">{template.estimatedDuration} min</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Workouts List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Your Workouts</h2>
                <button
                  onClick={() => setShowForm(true)}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Workout</span>
                </button>
              </div>

              <div className="space-y-4">
                {(workouts || []).map((workout) => (
                  <div key={workout._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-medium text-gray-900">{workout.title}</h3>
                          <span className={`px-2 py-1 text-xs rounded-full ${getWorkoutTypeColor(workout.type)}`}>
                            {workout.type}
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${getDifficultyColor(workout.difficulty)}`}>
                            {workout.difficulty}
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            workout.status === 'completed' ? 'bg-green-100 text-green-800' :
                            workout.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {workout.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{workout.description}</p>
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                          <span>{workout.exercises?.length || 0} exercises</span>
                          <span>{workout.estimatedDuration} min</span>
                          {workout.actualDuration && (
                            <span>Completed in {workout.actualDuration} min</span>
                          )}
                        </div>

                        {workout.exercises && workout.exercises.length > 0 && (
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">Exercises:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {workout.exercises.slice(0, 3).map((exercise, index) => (
                                <span key={index} className="px-2 py-1 bg-gray-100 rounded text-xs">
                                  {exercise.name}
                                </span>
                              ))}
                              {workout.exercises.length > 3 && (
                                <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                                  +{workout.exercises.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col space-y-2 ml-4">
                        {workout.status === 'draft' && (
                          <button
                            onClick={() => startWorkoutSession(workout)}
                            className="btn btn-sm btn-primary flex items-center space-x-1"
                          >
                            <Play className="w-3 h-3" />
                            <span>Start</span>
                          </button>
                        )}
                        <button className="btn btn-sm btn-outline flex items-center space-x-1">
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button className="btn btn-sm btn-outline flex items-center space-x-1">
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </button>
                        <button className="btn btn-sm btn-outline text-red-600 hover:bg-red-50 flex items-center space-x-1">
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {workouts.length === 0 && (
                  <div className="text-center py-8">
                    <Dumbbell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No workouts yet</h3>
                    <p className="text-gray-600 mb-4">Create your first custom workout to get started</p>
                    <button
                      onClick={() => setShowForm(true)}
                      className="btn btn-primary"
                    >
                      Create Workout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Workout Creation Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 my-8">
              <h2 className="text-xl font-semibold mb-4">Create New Workout</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      className="input w-full"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                      className="input w-full"
                    >
                      <option value="strength">Strength</option>
                      <option value="cardio">Cardio</option>
                      <option value="flexibility">Flexibility</option>
                      <option value="hiit">HIIT</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="input w-full"
                    rows="3"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
                      className="input w-full"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Duration (min)</label>
                    <input
                      type="number"
                      value={formData.estimatedDuration}
                      onChange={(e) => setFormData({...formData, estimatedDuration: Number(e.target.value)})}
                      className="input w-full"
                      min="10"
                      max="180"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Warmup</label>
                  <textarea
                    value={formData.warmup}
                    onChange={(e) => setFormData({...formData, warmup: e.target.value})}
                    className="input w-full"
                    rows="2"
                    placeholder="e.g., 5 minutes light cardio, dynamic stretches"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">Exercises</label>
                    <button
                      type="button"
                      onClick={addExercise}
                      className="btn btn-sm btn-secondary"
                    >
                      Add Exercise
                    </button>
                  </div>
                  <div className="space-y-3">
                    {formData.exercises.map((exercise, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-3">
                        <div className="grid grid-cols-2 gap-2 mb-2">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Exercise</label>
                            <select
                              value={exercise.name}
                              onChange={(e) => updateExercise(index, 'name', e.target.value)}
                              className="input w-full text-sm"
                            >
                              <option value="">Select exercise</option>
                              {exerciseLibrary.map((ex) => (
                                <option key={ex.name} value={ex.name}>{ex.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Sets</label>
                            <input
                              type="number"
                              value={exercise.sets}
                              onChange={(e) => updateExercise(index, 'sets', Number(e.target.value))}
                              className="input w-full text-sm"
                              min="1"
                              max="10"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2 mb-2">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Reps</label>
                            <input
                              type="number"
                              value={exercise.reps}
                              onChange={(e) => updateExercise(index, 'reps', Number(e.target.value))}
                              className="input w-full text-sm"
                              min="1"
                              max="50"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Weight (kg)</label>
                            <input
                              type="number"
                              value={exercise.weight}
                              onChange={(e) => updateExercise(index, 'weight', Number(e.target.value))}
                              className="input w-full text-sm"
                              min="0"
                              max="500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Rest (sec)</label>
                            <input
                              type="number"
                              value={exercise.restTime}
                              onChange={(e) => updateExercise(index, 'restTime', Number(e.target.value))}
                              className="input w-full text-sm"
                              min="0"
                              max="300"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeExercise(index)}
                            className="btn btn-sm btn-outline text-red-600"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cooldown</label>
                  <textarea
                    value={formData.cooldown}
                    onChange={(e) => setFormData({...formData, cooldown: e.target.value})}
                    className="input w-full"
                    rows="2"
                    placeholder="e.g., 5 minutes stretching, foam rolling"
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="btn btn-outline flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary flex-1"
                  >
                    {loading ? 'Creating...' : 'Create Workout'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomWorkoutsPage; 
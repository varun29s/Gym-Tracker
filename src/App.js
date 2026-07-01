import React, { useState, useEffect } from 'react';
import { Dumbbell, Plus, Calendar, TrendingUp, Trash2, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './App.css';

// Adds a lightweight Material-style ripple to a button on click
function spawnRipple(e) {
  const btn = e.currentTarget;
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const span = document.createElement('span');
  span.className = 'ripple-span';
  span.style.width = span.style.height = `${size}px`;
  span.style.left = `${e.clientX - rect.left - size / 2}px`;
  span.style.top = `${e.clientY - rect.top - size / 2}px`;
  btn.appendChild(span);
  setTimeout(() => span.remove(), 600);
}

export default function GymTracker() {
  const [workouts, setWorkouts] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [activeTab, setActiveTab] = useState('log');
  const [meals, setMeals] = useState([]);
  const [showAddMeal, setShowAddMeal] = useState(false);
  const [newMeal, setNewMeal] = useState({
    date: new Date().toISOString().split('T')[0],
    name: '',
    foods: []
  });
  const [newFood, setNewFood] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fats: ''
  });

  const [showAddWorkout, setShowAddWorkout] = useState(false);
  const [newWorkout, setNewWorkout] = useState({
    date: new Date().toISOString().split('T')[0],
    exercises: []
  });
  const [newExercise, setNewExercise] = useState({
    name: '',
    sets: '',
    reps: '',
    weight: ''
  });

  const [showExerciseLibrary, setShowExerciseLibrary] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const exerciseLibrary = {
    chest: [
      'Barbell Bench Press', 'Incline Barbell Bench Press', 'Decline Barbell Bench Press',
      'Dumbbell Bench Press', 'Incline Dumbbell Press', 'Decline Dumbbell Press',
      'Dumbbell Flyes', 'Incline Dumbbell Flyes', 'Cable Flyes', 'Cable Crossover',
      'Push-ups', 'Decline Push-ups', 'Diamond Push-ups', 'Wide Push-ups',
      'Chest Dips', 'Pec Deck Machine', 'Chest Press Machine', 'Landmine Press',
      'Svend Press', 'Plate Squeeze Press'
    ],
    back: [
      'Deadlift', 'Romanian Deadlift', 'Sumo Deadlift', 'Trap Bar Deadlift',
      'Barbell Row', 'Bent Over Row', 'Pendlay Row', 'T-Bar Row',
      'Dumbbell Row', 'One Arm Dumbbell Row', 'Seal Row',
      'Pull-ups', 'Chin-ups', 'Wide Grip Pull-ups', 'Neutral Grip Pull-ups',
      'Lat Pulldown', 'Close Grip Lat Pulldown', 'Wide Grip Lat Pulldown',
      'Cable Row', 'Seated Cable Row', 'Face Pulls', 'Straight Arm Pulldown',
      'Hyperextensions', 'Good Mornings', 'Rack Pulls', 'Inverted Rows',
      'Meadows Row', 'Kroc Rows'
    ],
    legs: [
      'Barbell Squat', 'Front Squat', 'Back Squat', 'Box Squat', 'Pause Squat',
      'Goblet Squat', 'Bulgarian Split Squat', 'Walking Lunges', 'Reverse Lunges',
      'Leg Press', 'Hack Squat', 'Leg Extension', 'Leg Curl', 'Lying Leg Curl',
      'Standing Leg Curl', 'Seated Leg Curl', 'Nordic Curls',
      'Calf Raises', 'Seated Calf Raises', 'Donkey Calf Raises',
      'Step-ups', 'Single Leg Press', 'Sissy Squat', 'Pistol Squat',
      'Sumo Squat', 'Zercher Squat', 'Jefferson Squat'
    ],
    shoulders: [
      'Overhead Press', 'Military Press', 'Push Press', 'Seated Shoulder Press',
      'Dumbbell Shoulder Press', 'Arnold Press', 'Bradford Press',
      'Lateral Raises', 'Dumbbell Lateral Raises', 'Cable Lateral Raises',
      'Front Raises', 'Dumbbell Front Raises', 'Barbell Front Raises',
      'Rear Delt Flyes', 'Reverse Pec Deck', 'Face Pulls',
      'Upright Row', 'Barbell Upright Row', 'Dumbbell Upright Row',
      'Pike Push-ups', 'Handstand Push-ups', 'Landmine Press', 'Bus Driver', 'Plate Raises'
    ],
    arms: [
      'Barbell Curl', 'EZ Bar Curl', 'Preacher Curl', 'Concentration Curl',
      'Dumbbell Curl', 'Hammer Curl', 'Incline Dumbbell Curl', 'Spider Curl',
      'Cable Curl', 'Cable Hammer Curl', '21s Curls', 'Zottman Curl',
      'Close Grip Bench Press', 'Skull Crushers', 'Tricep Dips',
      'Overhead Tricep Extension', 'Dumbbell Tricep Extension',
      'Cable Tricep Pushdown', 'Rope Pushdown', 'Diamond Push-ups',
      'Tricep Kickback', 'JM Press', 'Tate Press', 'French Press'
    ],
    core: [
      'Plank', 'Side Plank', 'Ab Wheel Rollout', 'Hanging Leg Raises',
      'Crunches', 'Bicycle Crunches', 'Russian Twists', 'Cable Crunches',
      'Sit-ups', 'V-ups', 'Leg Raises', 'Mountain Climbers',
      'Dead Bug', 'Bird Dog', 'Pallof Press', 'Wood Choppers',
      'Dragon Flag', 'Windshield Wipers', 'L-Sit', 'Hollow Body Hold',
      'Ab Crunch Machine', 'Oblique Crunches'
    ],
    olympic: [
      'Clean and Jerk', 'Power Clean', 'Hang Clean', 'Clean Pull',
      'Snatch', 'Power Snatch', 'Hang Snatch', 'Snatch Pull',
      'Clean and Press', 'Push Jerk', 'Split Jerk', 'Muscle Snatch',
      'Muscle Clean', 'Hang Power Clean', 'Hang Power Snatch'
    ],
    functional: [
      'Burpees', 'Box Jumps', 'Battle Ropes', 'Kettlebell Swing',
      'Turkish Get-up', "Farmer's Walk", 'Sled Push', 'Sled Pull',
      'Tire Flip', 'Medicine Ball Slam', 'Wall Balls', 'Rope Climbs',
      'Prowler Push', 'Sandbag Carry', 'Atlas Stone Lift', 'Yoke Walk'
    ],
    cardio: [
      'Running', 'Treadmill', 'Sprints', 'Hill Sprints',
      'Rowing Machine', 'Assault Bike', 'Cycling', 'Elliptical',
      'Stair Climber', 'Jump Rope', 'Swimming', 'Shadow Boxing',
      'Jumping Jacks', 'High Knees', 'Butt Kicks'
    ],
    stretching: [
      'Hamstring Stretch', 'Quad Stretch', 'Hip Flexor Stretch',
      'Calf Stretch', 'Shoulder Stretch', 'Tricep Stretch',
      'Chest Stretch', 'Back Stretch', 'Neck Stretch',
      'IT Band Stretch', 'Glute Stretch', 'Spinal Twist'
    ]
  };

  const allExercises = Object.values(exerciseLibrary).flat().sort();

  const filteredExercises = selectedCategory === 'all'
    ? allExercises.filter(ex => ex.toLowerCase().includes(searchTerm.toLowerCase()))
    : exerciseLibrary[selectedCategory]?.filter(ex => ex.toLowerCase().includes(searchTerm.toLowerCase())) || [];

  const selectExercise = (exerciseName) => {
    setNewExercise(prev => ({ ...prev, name: exerciseName }));
    setShowExerciseLibrary(false);
    setSearchTerm('');
  };

  useEffect(() => {
    loadData();

    const handleClickOutside = (event) => {
      if (showExerciseLibrary && !event.target.closest('.exercise-library-container')) {
        setShowExerciseLibrary(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showExerciseLibrary]);

  const loadData = async () => {
    try {
      const workoutsData = localStorage.getItem('gym-workouts');
      const exercisesData = localStorage.getItem('gym-exercises');
      const mealsData = localStorage.getItem('gym-meals');

      if (workoutsData) setWorkouts(JSON.parse(workoutsData));
      if (exercisesData) setExercises(JSON.parse(exercisesData));
      if (mealsData) setMeals(JSON.parse(mealsData));
    } catch (error) {
      console.log('No previous data found');
    }
  };

  const saveData = async (updatedWorkouts, updatedExercises, updatedMeals) => {
    try {
      if (updatedWorkouts !== undefined) localStorage.setItem('gym-workouts', JSON.stringify(updatedWorkouts));
      if (updatedExercises !== undefined) localStorage.setItem('gym-exercises', JSON.stringify(updatedExercises));
      if (updatedMeals !== undefined) localStorage.setItem('gym-meals', JSON.stringify(updatedMeals));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const addExerciseToWorkout = () => {
    if (newExercise.name && newExercise.sets && newExercise.reps) {
      const exercise = {
        id: Date.now(),
        ...newExercise,
        sets: parseInt(newExercise.sets),
        reps: parseInt(newExercise.reps),
        weight: parseFloat(newExercise.weight) || 0
      };

      setNewWorkout(prev => ({ ...prev, exercises: [...prev.exercises, exercise] }));
      setNewExercise({ name: '', sets: '', reps: '', weight: '' });
    }
  };

  const saveWorkout = () => {
    if (newWorkout.exercises.length > 0) {
      const workout = { id: Date.now(), ...newWorkout };
      const updatedWorkouts = [workout, ...workouts];
      const updatedExercises = [...exercises];

      newWorkout.exercises.forEach(ex => {
        const existingExercise = updatedExercises.find(e => e.name.toLowerCase() === ex.name.toLowerCase());
        if (!existingExercise) {
          updatedExercises.push({
            name: ex.name,
            history: [{ date: newWorkout.date, weight: ex.weight, sets: ex.sets, reps: ex.reps }]
          });
        } else {
          existingExercise.history.push({ date: newWorkout.date, weight: ex.weight, sets: ex.sets, reps: ex.reps });
        }
      });

      setWorkouts(updatedWorkouts);
      setExercises(updatedExercises);
      saveData(updatedWorkouts, updatedExercises, undefined);

      setNewWorkout({ date: new Date().toISOString().split('T')[0], exercises: [] });
      setShowAddWorkout(false);
    }
  };

  const deleteWorkout = (id) => {
    const updatedWorkouts = workouts.filter(w => w.id !== id);
    setWorkouts(updatedWorkouts);
    saveData(updatedWorkouts, undefined, undefined);
  };

  const addFoodToMeal = () => {
    if (newFood.name && newFood.calories) {
      const food = {
        id: Date.now(),
        ...newFood,
        calories: parseInt(newFood.calories),
        protein: parseFloat(newFood.protein) || 0,
        carbs: parseFloat(newFood.carbs) || 0,
        fats: parseFloat(newFood.fats) || 0
      };

      setNewMeal(prev => ({ ...prev, foods: [...prev.foods, food] }));
      setNewFood({ name: '', calories: '', protein: '', carbs: '', fats: '' });
    }
  };

  const saveMeal = () => {
    if (newMeal.name && newMeal.foods.length > 0) {
      const meal = { id: Date.now(), ...newMeal };
      const updatedMeals = [meal, ...meals];
      setMeals(updatedMeals);
      saveData(undefined, undefined, updatedMeals);

      setNewMeal({ date: new Date().toISOString().split('T')[0], name: '', foods: [] });
      setShowAddMeal(false);
    }
  };

  const deleteMeal = (id) => {
    const updatedMeals = meals.filter(m => m.id !== id);
    setMeals(updatedMeals);
    saveData(undefined, undefined, updatedMeals);
  };

  const removeFoodFromMeal = (foodId) => {
    setNewMeal(prev => ({ ...prev, foods: prev.foods.filter(f => f.id !== foodId) }));
  };

  const getMealTotals = (meal) => {
    return meal.foods.reduce((totals, food) => ({
      calories: totals.calories + food.calories,
      protein: totals.protein + food.protein,
      carbs: totals.carbs + food.carbs,
      fats: totals.fats + food.fats
    }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
  };

  const getDailyTotals = (date) => {
    const dayMeals = meals.filter(m => m.date === date);
    return dayMeals.reduce((totals, meal) => {
      const mealTotals = getMealTotals(meal);
      return {
        calories: totals.calories + mealTotals.calories,
        protein: totals.protein + mealTotals.protein,
        carbs: totals.carbs + mealTotals.carbs,
        fats: totals.fats + mealTotals.fats
      };
    }, { calories: 0, protein: 0, carbs: 0, fats: 0 });
  };

  const removeExerciseFromWorkout = (exerciseId) => {
    setNewWorkout(prev => ({ ...prev, exercises: prev.exercises.filter(e => e.id !== exerciseId) }));
  };

  const getProgressData = (exerciseName) => {
    const exercise = exercises.find(e => e.name === exerciseName);
    if (!exercise) return [];

    return exercise.history
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(h => ({
        date: new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        weight: h.weight,
        volume: h.weight * h.sets * h.reps
      }));
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white p-4">
      <div className="max-w-6xl mx-auto">
        <header className="app-header text-center mb-8 pt-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Dumbbell className="header-icon-anim w-10 h-10 text-blue-400" />
            <h1 className="gradient-heading-anim text-4xl font-bold">Gym Tracker</h1>
          </div>
          <p className="text-gray-400">Track your workouts and progress</p>
        </header>

        <div className="flex gap-2 mb-6 border-b border-gray-700">
          <button onClick={() => setActiveTab('log')} className={`tab-btn px-6 py-3 font-medium transition-colors ${activeTab === 'log' ? 'tab-active text-blue-400' : 'text-gray-400 hover:text-gray-300'}`}>
            <Calendar className="w-4 h-4 inline mr-2" />Workout Log
          </button>
          <button onClick={() => setActiveTab('nutrition')} className={`tab-btn px-6 py-3 font-medium transition-colors ${activeTab === 'nutrition' ? 'tab-active text-blue-400' : 'text-gray-400 hover:text-gray-300'}`}>
            <Plus className="w-4 h-4 inline mr-2" />Nutrition
          </button>
          <button onClick={() => setActiveTab('progress')} className={`tab-btn px-6 py-3 font-medium transition-colors ${activeTab === 'progress' ? 'tab-active text-blue-400' : 'text-gray-400 hover:text-gray-300'}`}>
            <TrendingUp className="w-4 h-4 inline mr-2" />Progress
          </button>
        </div>

        {activeTab === 'log' && (
          <div key="log" className="tab-panel">
            <button onClick={(e) => { spawnRipple(e); setShowAddWorkout(true); }} className="btn-anim w-full mb-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <Plus className="w-5 h-5" />Log New Workout
            </button>

            {showAddWorkout && (
              <div className="modal-pop bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold">New Workout</h3>
                  <button onClick={() => setShowAddWorkout(false)} className="text-gray-400 hover:text-white transition-transform hover:rotate-90 duration-200"><X className="w-5 h-5" /></button>
                </div>

                <input type="date" value={newWorkout.date} onChange={(e) => setNewWorkout({ ...newWorkout, date: e.target.value })} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 mb-4 text-white" />

                <div className="mb-4 exercise-library-container">
                  <div className="relative">
                    <input type="text" placeholder="Exercise name (type or click Browse button)" value={newExercise.name} onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white mb-2" />
                    <button type="button" onClick={() => setShowExerciseLibrary(!showExerciseLibrary)} className="absolute right-2 top-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm">Browse</button>

                    {showExerciseLibrary && (
                      <div className="library-dropdown absolute z-10 w-full bg-gray-800 border border-gray-600 rounded-lg shadow-xl max-h-96 overflow-y-auto mt-1">
                        <div className="sticky top-0 bg-gray-800 p-3 border-b border-gray-700">
                          <div className="flex justify-between items-center mb-2">
                            <input type="text" placeholder="Search exercises..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onClick={(e) => e.stopPropagation()} className="flex-1 bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm text-white mr-2" />
                            <button type="button" onClick={(e) => { e.stopPropagation(); setShowExerciseLibrary(false); setSearchTerm(''); }} className="text-gray-400 hover:text-white transition-transform hover:rotate-90 duration-200"><X className="w-5 h-5" /></button>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {['all', 'chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'olympic', 'functional', 'cardio', 'stretching'].map(cat => (
                              <button key={cat} type="button" onClick={(e) => { e.stopPropagation(); setSelectedCategory(cat); }} className={`category-chip px-2 py-1 rounded text-xs ${selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="p-2">
                          {filteredExercises.map((exercise, idx) => (
                            <button key={idx} type="button" onClick={(e) => { e.stopPropagation(); selectExercise(exercise); }} className="library-item-anim w-full text-left px-3 py-2 hover:bg-gray-700 rounded text-sm text-white">{exercise}</button>
                          ))}
                          {filteredExercises.length === 0 && (
                            <p className="text-gray-400 text-sm p-3 text-center">No exercises found</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <input type="number" placeholder="Sets" value={newExercise.sets} onChange={(e) => setNewExercise({ ...newExercise, sets: e.target.value })} className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white" />
                    <input type="number" placeholder="Reps" value={newExercise.reps} onChange={(e) => setNewExercise({ ...newExercise, reps: e.target.value })} className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white" />
                    <input type="number" step="0.5" placeholder="Weight (kg)" value={newExercise.weight} onChange={(e) => setNewExercise({ ...newExercise, weight: e.target.value })} className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white" />
                  </div>
                </div>

                <button onClick={addExerciseToWorkout} type="button" className="btn-anim w-full bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg mb-4 transition-colors">Add Exercise</button>

                {newWorkout.exercises.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-semibold mb-2">Exercises in this workout:</h4>
                    {newWorkout.exercises.map((ex, idx) => (
                      <div key={ex.id} className="row-anim flex justify-between items-center bg-gray-700 rounded-lg px-4 py-2 mb-2" style={{ animationDelay: `${idx * 40}ms` }}>
                        <span>{ex.name}: {ex.sets} x {ex.reps} @ {ex.weight}kg</span>
                        <button onClick={() => removeExerciseFromWorkout(ex.id)} className="text-red-400 hover:text-red-300 transition-transform hover:scale-125"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                )}

                <button onClick={(e) => { spawnRipple(e); saveWorkout(); }} type="button" disabled={newWorkout.exercises.length === 0} className="btn-anim w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors">Save Workout</button>
              </div>
            )}

            <div className="space-y-4">
              {workouts.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Dumbbell className="empty-icon-anim w-16 h-16 mx-auto mb-4" />
                  <p>No workouts logged yet. Start by adding your first workout!</p>
                </div>
              ) : (
                workouts.map((workout, wIdx) => (
                  <div key={workout.id} className="card-anim bg-gray-800 rounded-lg p-6 border border-gray-700" style={{ animationDelay: `${Math.min(wIdx, 6) * 60}ms` }}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-blue-400">{new Date(workout.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h3>
                        <p className="text-gray-400 text-sm">{workout.exercises.length} exercises</p>
                      </div>
                      <button onClick={() => deleteWorkout(workout.id)} className="text-red-400 hover:text-red-300 transition-transform hover:scale-125"><Trash2 className="w-5 h-5" /></button>
                    </div>

                    <div className="space-y-2">
                      {workout.exercises.map((ex, exIdx) => (
                        <div key={ex.id} className="row-anim bg-gray-700 rounded-lg px-4 py-3" style={{ animationDelay: `${exIdx * 40}ms` }}>
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{ex.name}</span>
                            <span className="text-gray-400">{ex.sets} × {ex.reps} @ {ex.weight}kg</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'nutrition' && (
          <div key="nutrition" className="tab-panel">
            <button onClick={(e) => { spawnRipple(e); setShowAddMeal(true); }} className="btn-anim w-full mb-6 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"><Plus className="w-5 h-5" />Log Meal</button>

            {showAddMeal && (
              <div className="modal-pop bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold">New Meal</h3>
                  <button onClick={() => setShowAddMeal(false)} className="text-gray-400 hover:text-white transition-transform hover:rotate-90 duration-200"><X className="w-5 h-5" /></button>
                </div>

                <input type="date" value={newMeal.date} onChange={(e) => setNewMeal({ ...newMeal, date: e.target.value })} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 mb-3 text-white" />

                <input type="text" placeholder="Meal name (e.g., Breakfast, Lunch, Dinner, Snack)" value={newMeal.name} onChange={(e) => setNewMeal({ ...newMeal, name: e.target.value })} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 mb-4 text-white" />

                <div className="mb-4">
                  <input type="text" placeholder="Food name" value={newFood.name} onChange={(e) => setNewFood({ ...newFood, name: e.target.value })} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 mb-2 text-white" />
                  <div className="grid grid-cols-4 gap-2">
                    <input type="number" placeholder="Calories" value={newFood.calories} onChange={(e) => setNewFood({ ...newFood, calories: e.target.value })} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm" />
                    <input type="number" step="0.1" placeholder="Protein (g)" value={newFood.protein} onChange={(e) => setNewFood({ ...newFood, protein: e.target.value })} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm" />
                    <input type="number" step="0.1" placeholder="Carbs (g)" value={newFood.carbs} onChange={(e) => setNewFood({ ...newFood, carbs: e.target.value })} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm" />
                    <input type="number" step="0.1" placeholder="Fats (g)" value={newFood.fats} onChange={(e) => setNewFood({ ...newFood, fats: e.target.value })} className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm" />
                  </div>
                </div>

                <button onClick={addFoodToMeal} className="btn-anim w-full bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg mb-4 transition-colors">Add Food</button>

                {newMeal.foods.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-semibold mb-2">Foods in this meal:</h4>
                    {newMeal.foods.map((food, idx) => (
                      <div key={food.id} className="row-anim flex justify-between items-start bg-gray-700 rounded-lg px-4 py-2 mb-2" style={{ animationDelay: `${idx * 40}ms` }}>
                        <div className="flex-1">
                          <div className="font-medium">{food.name}</div>
                          <div className="text-sm text-gray-400">{food.calories} cal | P: {food.protein}g | C: {food.carbs}g | F: {food.fats}g</div>
                        </div>
                        <button onClick={() => removeFoodFromMeal(food.id)} className="text-red-400 hover:text-red-300 transition-transform hover:scale-125"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                    <div className="totals-banner bg-blue-900 rounded-lg px-4 py-2 mt-2">
                      <div className="font-semibold text-blue-300">Meal Totals:</div>
                      <div className="text-sm text-blue-200">{getMealTotals(newMeal).calories} cal | P: {getMealTotals(newMeal).protein.toFixed(1)}g | C: {getMealTotals(newMeal).carbs.toFixed(1)}g | F: {getMealTotals(newMeal).fats.toFixed(1)}g</div>
                    </div>
                  </div>
                )}

                <button onClick={(e) => { spawnRipple(e); saveMeal(); }} disabled={!newMeal.name || newMeal.foods.length === 0} className="btn-anim w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors">Save Meal</button>
              </div>
            )}

            <div className="space-y-4">
              {meals.length === 0 ? (
                <div className="text-center py-12 text-gray-400"><Plus className="empty-icon-anim w-16 h-16 mx-auto mb-4" /><p>No meals logged yet. Start tracking your nutrition!</p></div>
              ) : (
                (() => {
                  const mealsByDate = meals.reduce((acc, meal) => {
                    if (!acc[meal.date]) acc[meal.date] = [];
                    acc[meal.date].push(meal);
                    return acc;
                  }, {});

                  return Object.entries(mealsByDate)
                    .sort(([dateA], [dateB]) => new Date(dateB) - new Date(dateA))
                    .map(([date, dayMeals], dayIdx) => {
                      const dailyTotals = getDailyTotals(date);
                      return (
                        <div key={date} className="card-anim bg-gray-800 rounded-lg p-6 border border-gray-700" style={{ animationDelay: `${Math.min(dayIdx, 6) * 60}ms` }}>
                          <div className="mb-4">
                            <h3 className="text-xl font-semibold text-green-400">{new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h3>
                            <div className="totals-banner bg-green-900 rounded-lg px-4 py-2 mt-2">
                              <div className="font-semibold text-green-300">Daily Totals:</div>
                              <div className="text-sm text-green-200">{dailyTotals.calories} cal | P: {dailyTotals.protein.toFixed(1)}g | C: {dailyTotals.carbs.toFixed(1)}g | F: {dailyTotals.fats.toFixed(1)}g</div>
                            </div>
                          </div>

                          <div className="space-y-3">
                            {dayMeals.map((meal, mealIdx) => {
                              const mealTotals = getMealTotals(meal);
                              return (
                                <div key={meal.id} className="row-anim bg-gray-700 rounded-lg p-4" style={{ animationDelay: `${mealIdx * 50}ms` }}>
                                  <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-semibold text-lg">{meal.name}</h4>
                                    <button onClick={() => deleteMeal(meal.id)} className="text-red-400 hover:text-red-300 transition-transform hover:scale-125"><Trash2 className="w-4 h-4" /></button>
                                  </div>

                                  <div className="space-y-1 mb-2">
                                    {meal.foods.map((food) => (
                                      <div key={food.id} className="text-sm text-gray-300">• {food.name} - {food.calories} cal (P: {food.protein}g, C: {food.carbs}g, F: {food.fats}g)</div>
                                    ))}
                                  </div>

                                  <div className="text-sm font-medium text-blue-300 pt-2 border-t border-gray-600">Totals: {mealTotals.calories} cal | P: {mealTotals.protein.toFixed(1)}g | C: {mealTotals.carbs.toFixed(1)}g | F: {mealTotals.fats.toFixed(1)}g</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    });
                })()
              )}
            </div>
          </div>
        )}

        {activeTab === 'progress' && (
          <div key="progress" className="tab-panel">
            {exercises.length === 0 ? (
              <div className="text-center py-12 text-gray-400"><TrendingUp className="empty-icon-anim w-16 h-16 mx-auto mb-4" /><p>No exercise history yet. Log some workouts to see your progress!</p></div>
            ) : (
              <div className="space-y-8">
                {exercises.map((exercise, exIdx) => {
                  const data = getProgressData(exercise.name);
                  const latestWeight = data[data.length - 1]?.weight || 0;
                  const startWeight = data[0]?.weight || 0;
                  const improvement = latestWeight - startWeight;

                  return (
                    <div key={exercise.name} className="card-anim bg-gray-800 rounded-lg p-6 border border-gray-700" style={{ animationDelay: `${Math.min(exIdx, 6) * 70}ms` }}>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-blue-400">{exercise.name}</h3>
                          <p className="text-gray-400 text-sm">{exercise.history.length} sessions logged</p>
                        </div>
                        {improvement !== 0 && (
                          <div className={`px-3 py-1 rounded-full text-sm font-medium ${improvement > 0 ? 'bg-green-900 text-green-300 badge-positive' : 'bg-red-900 text-red-300 badge-negative'}`}>{improvement > 0 ? '+' : ''}{improvement.toFixed(1)}kg</div>
                        )}
                      </div>

                      {data.length > 1 && (
                        <div className="chart-wrap">
                          <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={data}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                              <XAxis dataKey="date" stroke="#9CA3AF" />
                              <YAxis stroke="#9CA3AF" />
                              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }} labelStyle={{ color: '#E5E7EB' }} />
                              <Legend />
                              <Line type="monotone" dataKey="weight" stroke="#60A5FA" name="Weight (kg)" strokeWidth={2} isAnimationActive={true} animationDuration={900} animationEasing="ease-out" dot={{ r: 3 }} activeDot={{ r: 6 }} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
    </>
  );
}
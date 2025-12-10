
import React, { useState, useEffect } from 'react';
import { User, ViewState, LevelNode, LessonContent, Subject } from './types';
import { generateLesson, generateExamPrep } from './services/geminiService';
import { Button, Card, Input, ProgressBar } from './components/ui/Common';
import { 
  Flame, 
  Coins, 
  Map as MapIcon, 
  BookOpen, 
  User as UserIcon, 
  GraduationCap, 
  Check, 
  X, 
  Lock, 
  Trophy,
  LogOut,
  BrainCircuit,
  BarChart as BarChartIcon,
  Moon,
  Sun,
  Library,
  Snowflake,
  LifeBuoy,
  Globe,
  Briefcase,
  Headphones,
  Mail,
  Gamepad2,
  Smile,
  Book,
  Scroll
} from 'lucide-react';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// --- CURRICULUM DATA ---
const BASE_HISTORY_LEVELS: LevelNode[] = [
  { id: 'h1', title: 'Древний Египет', topic: 'Пирамиды Древнего Египта', description: 'Земля Фараонов', position: 'center', icon: '🏜️' },
  { id: 'h2', title: 'Боги Греции', topic: 'Мифология Древней Греции', description: 'Зевс и Олимп', position: 'left', icon: '⚡' },
  { id: 'h3', title: 'Спарта', topic: 'Спартанские воины', description: 'Это Спарта!', position: 'right', icon: '🛡️' },
  // Practice 1
  { id: 'p1', title: 'Практика I', topic: 'Повторение Древнего Мира', description: 'Закрепление материала', position: 'center', icon: '🎯', isPractice: true },
  { id: 'h4', title: 'Римская Империя', topic: 'Расцвет Римской Империи', description: 'Все дороги ведут в Рим', position: 'center', icon: '🏛️' },
  { id: 'h5', title: 'Викинги', topic: 'Эпоха Викингов', description: 'Рейдеры с севера', position: 'left', icon: '🪓' },
  { id: 'h6', title: 'Рыцари', topic: 'Средневековые рыцари', description: 'Честь и доспехи', position: 'right', icon: '⚔️' },
  // Practice 2
  { id: 'p2', title: 'Практика II', topic: 'Повторение Средних веков', description: 'Закрепление материала', position: 'center', icon: '🎯', isPractice: true },
  { id: 'h7', title: 'Ренессанс', topic: 'Искусство Ренессанса', description: 'Возрождение культуры', position: 'center', icon: '🎨' },
];

const EXTRA_MATERIALS_DATA = [
  { 
    id: 'm1', 
    title: 'Как строили Пирамиды?', 
    preview: 'Тайны древних инженеров', 
    content: 'Долгое время считалось, что пирамиды строили рабы. Однако недавние раскопки показали, что это были наемные рабочие, которые жили в специальных деревнях, хорошо питались и получали медицинскую помощь. Для строительства использовались сложные системы пандусов (спиральных или прямых), по которым затаскивали огромные блоки известняка и гранита. Вода использовалась для смачивания песка перед санями, что уменьшало трение и облегчало транспортировку.'
  },
  { 
    id: 'm2', 
    title: 'Кодекс Рыцаря', 
    preview: 'Честь, отвага и манеры', 
    content: 'Рыцарский кодекс чести (шивальри) предписывал воину быть не только сильным в бою, но и благородным в мирной жизни. Рыцарь был обязан защищать слабых, служить своему сеньору, быть верным слову и набожным. Интересно, что обучение рыцаря начиналось с 7 лет, когда мальчика отдавали в пажи. В 14 он становился оруженосцем, и только к 21 году мог быть посвящен в рыцари.'
  },
  { 
    id: 'm3', 
    title: 'Спартанское воспитание', 
    preview: 'Агоге: школа выживания', 
    content: 'Воспитание в Спарте называлось "Агоге". Мальчиков забирали из семьи в 7 лет. Они жили в казармах, спали на тростниковых подстилках и носили одну тунику круглый год. Их кормили скудно, поощряя воровство еды для развития хитрости (но если ловили — жестоко наказывали). Главной целью было вырастить идеального воина, не знающего страха и боли.'
  },
  { 
    id: 'm4', 
    title: 'Римские дороги', 
    preview: 'Интернет античности', 
    content: 'Римляне построили более 400 000 км дорог, из которых 80 000 км были вымощены камнем. Эти дороги были настолько качественными, что некоторые используются до сих пор! Они строились слоями (песок, гравий, крупные камни) и всегда имели выпуклую форму, чтобы дождевая вода стекала к обочинам. Благодаря дорогам легионы могли быстро перемещаться, а торговля процветала.'
  },
  { 
    id: 'm5', 
    title: 'Кто такие Самураи?', 
    preview: 'Воины востока', 
    content: 'Самураи — это не просто воины, а благородное сословие в феодальной Японии. Их жизнь регулировалась кодексом Бусидо ("Путь воина"). Главным оружием самурая была катана, которая считалась "душой" воина. Самураи также увлекались поэзией, чайной церемонией и каллиграфией, считая, что воин должен быть развит всесторонне.'
  },
  { 
    id: 'm6', 
    title: 'Великие географические открытия', 
    preview: 'Мир становится больше', 
    content: 'В XV-XVII веках европейцы открыли морские пути в Африку, Америку, Азию и Океанию. Христофор Колумб искал путь в Индию, а открыл Америку. Фернан Магеллан совершил первое кругосветное путешествие, доказав, что Земля круглая. Эти открытия привели к обмену продуктами: в Европу попали картофель, томаты и кукуруза, а в Америку — лошади и пшеница.'
  },
];

const AVATAR_OPTIONS = ['👾', '🦊', '🐱', '🐶', '🦁', '🐯', '🐨', '🐼', '🐸', '🦄', '🐲', '👽', '🤖', '💀', '👻', '🤡'];

// --- APP COMPONENT ---

export default function App() {
  // -- State --
  const [view, setView] = useState<ViewState>('WELCOME');
  const [user, setUser] = useState<User | null>(null);
  const [currentLevel, setCurrentLevel] = useState<LevelNode | null>(null);
  const [lessonContent, setLessonContent] = useState<LessonContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showSantaMsg, setShowSantaMsg] = useState(false);
  
  // Modals / Overlays
  const [showSubjectMenu, setShowSubjectMenu] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [activeMaterial, setActiveMaterial] = useState<{title: string, content: string} | null>(null);

  // Registration State
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // -- Initialization / Persistence --
  useEffect(() => {
    // Dark mode init
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
    }

    const savedUser = localStorage.getItem('histolingo_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      // Ensure avatar exists for legacy users
      if (!parsedUser.avatar) parsedUser.avatar = '👾';
      checkStreak(parsedUser);
      setView('MAP');
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
    }
  }, [darkMode]);

  const saveUser = (u: User) => {
    localStorage.setItem('histolingo_user', JSON.stringify(u));
    setUser(u);
  };

  const checkStreak = (u: User) => {
    const today = new Date().toISOString().split('T')[0];
    const lastLogin = u.lastLoginDate.split('T')[0];
    
    let newStreak = u.streak;
    let hasFreeze = u.hasStreakFreeze;
    
    if (lastLogin !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (lastLogin === yesterdayStr) {
        newStreak += 1;
      } else {
        // Missed a day
        if (hasFreeze) {
          hasFreeze = false; // Consume freeze
        } else {
          newStreak = 0; // Reset
        }
      }
    }
    
    // Update login date
    const updatedUser = { ...u, streak: newStreak, hasStreakFreeze: hasFreeze, lastLoginDate: new Date().toISOString() };
    saveUser(updatedUser);
  };

  const handleLogin = (username: string, grade: number) => {
    const newUser: User = {
      username,
      grade,
      coins: 50, 
      streak: 1,
      lastLoginDate: new Date().toISOString(),
      xp: 0,
      completedLevels: [],
      hasStreakFreeze: false,
      selectedSubject: 'История',
      avatar: '👾',
      selectedTextbook: 'tb1'
    };
    saveUser(newUser);
    setView('MAP');
  };

  const handleLevelSelect = async (level: LevelNode) => {
    if (!user) return;
    
    const index = BASE_HISTORY_LEVELS.findIndex(l => l.id === level.id);
    const isLocked = index > 0 && !user.completedLevels.includes(BASE_HISTORY_LEVELS[index - 1].id);
    const isCompleted = user.completedLevels.includes(level.id);

    if (isLocked && !isCompleted) return;

    setCurrentLevel(level);
    setLoading(true);
    setView('LESSON');
    
    try {
      const content = await generateLesson(level.topic, user.grade);
      setLessonContent(content);
    } catch (e) {
      console.error(e);
      alert("Ой! История застряла. Попробуйте снова.");
      setView('MAP');
    } finally {
      setLoading(false);
    }
  };

  const handleLessonComplete = (coinsEarned: number, xpEarned: number) => {
    if (!user) return;
    
    const updatedCompletedLevels = new Set(user.completedLevels);
    if (currentLevel) {
      updatedCompletedLevels.add(currentLevel.id);
    }

    const updatedUser = {
      ...user,
      coins: user.coins + coinsEarned,
      xp: user.xp + xpEarned,
      completedLevels: Array.from(updatedCompletedLevels)
    };
    saveUser(updatedUser);
    setView('MAP');
    setCurrentLevel(null);
    setLessonContent(null);
  };

  const buyItem = (cost: number, itemType: 'freeze' | 'avatar') => {
    if (!user) return;
    if (user.coins >= cost) {
      if (itemType === 'freeze') {
        if (user.hasStreakFreeze) {
          alert("У вас уже есть заморозка!");
          return;
        }
        saveUser({ ...user, coins: user.coins - cost, hasStreakFreeze: true });
        alert("Заморозка куплена!");
      } else if (itemType === 'avatar') {
        // Open avatar picker
        setShowAvatarPicker(true);
      }
    } else {
      alert("Недостаточно монет!");
    }
  };

  const selectAvatar = (emoji: string) => {
    if (!user) return;
    saveUser({ ...user, coins: user.coins - 50, avatar: emoji });
    setShowAvatarPicker(false);
  };

  const toggleSubjectMenu = () => {
    setShowSubjectMenu(!showSubjectMenu);
  };
  
  const handleSelectSubject = (s: string) => {
    if (!user) return;
    saveUser({ ...user, selectedSubject: s });
    setShowSubjectMenu(false);
    alert(`Предмет изменен на: ${s}. (В демо-версии уроки пока только по Истории)`);
  };

  const handleSantaClick = () => {
    setShowSantaMsg(true);
    setTimeout(() => setShowSantaMsg(false), 3000);
  };

  // --- MAP RENDER LOGIC ---
  const renderMap = () => {
    if (!user) return null;
    
    const NODE_HEIGHT = 140;
    const START_OFFSET = 60;

    return (
      <div className="relative w-full mx-auto max-w-lg" style={{ height: `${BASE_HISTORY_LEVELS.length * NODE_HEIGHT + 100}px` }}>
         {/* SVG PATH */}
         <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
           <path 
             d={BASE_HISTORY_LEVELS.reduce((path, level, i) => {
               const x = level.position === 'left' ? '25%' : level.position === 'right' ? '75%' : '50%';
               const y = i * NODE_HEIGHT + START_OFFSET;
               
               if (i === 0) return `M 50% ${y}`;
               
               const prevY = (i - 1) * NODE_HEIGHT + START_OFFSET;
               const prevX = BASE_HISTORY_LEVELS[i-1].position === 'left' ? '25%' : BASE_HISTORY_LEVELS[i-1].position === 'right' ? '75%' : '50%';
               
               // Bezier curve control points
               return `${path} C ${prevX} ${prevY + 60}, ${x} ${y - 60}, ${x} ${y}`;
             }, '')}
             fill="none"
             stroke="#94a3b8"
             strokeWidth="8"
             strokeDasharray="16 12"
             strokeLinecap="round"
             className="opacity-40"
           />
         </svg>

         {/* NODES */}
         {BASE_HISTORY_LEVELS.map((level, idx) => {
           const isCompleted = user.completedLevels.includes(level.id);
           const isLocked = idx > 0 && !user.completedLevels.includes(BASE_HISTORY_LEVELS[idx - 1].id) && !isCompleted;
           
           const leftPos = level.position === 'left' ? '25%' : level.position === 'right' ? '75%' : '50%';
           const topPos = idx * NODE_HEIGHT + START_OFFSET;

           return (
             <div 
                key={level.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
                style={{ left: leftPos, top: `${topPos}px` }}
             >
                <LevelNodeItem 
                   level={level} 
                   status={isCompleted ? 'completed' : isLocked ? 'locked' : 'current'} 
                   onClick={() => handleLevelSelect(level)}
                 />
             </div>
           );
         })}
      </div>
    );
  };

  // --- VIEWS ---

  if (view === 'WELCOME') {
    return (
      <div className="min-h-screen bg-brand-50 dark:bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-brand-200 dark:bg-brand-900 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 bg-accent-200 dark:bg-accent-900 rounded-full blur-3xl opacity-50"></div>

        <Card className="w-full max-w-md z-10 p-8 shadow-2xl border-0 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black text-brand-600 dark:text-brand-400 mb-2 tracking-tight">Histolingo</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Твой путь к знаниям начинается здесь</p>
          </div>

          <div className="space-y-4">
            <Input 
              label="Email" 
              placeholder="name@example.com" 
              type="email"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
            />
            <Input 
              label="Пароль" 
              placeholder="••••••••" 
              type="password"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
            />

            <Button 
              fullWidth 
              variant="outline" 
              className="mt-4 gap-3 !border-slate-300 dark:!border-slate-600"
              onClick={() => alert("Вход через Google доступен только в полной версии.")}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5.04c1.88 0 3.56.66 4.9 1.92l3.66-3.66C18.32 1.22 15.36 0 12 0 7.37 0 3.38 2.65 1.63 6.55l4.27 3.31C6.93 7.21 9.25 5.04 12 5.04"/>
                <path fill="#FBBC05" d="M23.53 12.3c0-.85-.08-1.68-.22-2.48H12v4.7h6.47c-.28 1.48-1.12 2.73-2.39 3.58l3.86 3.01c2.26-2.09 3.59-5.17 3.59-8.81"/>
                <path fill="#34A853" d="M5.9 14.86c-.34-1.01-.53-2.09-.53-3.2s.19-2.19.53-3.2L1.63 5.14C.59 7.21 0 9.53 0 12c0 2.47.59 4.79 1.63 6.86l4.27-3.3"/>
                <path fill="#4285F4" d="M12 23.95c3.24 0 5.96-1.08 7.95-2.91l-3.86-3.01c-1.08.72-2.45 1.15-4.09 1.15-2.75 0-5.07-2.17-5.96-5.15L1.63 17.3c1.75 3.9 5.74 6.65 10.37 6.65"/>
              </svg>
              Войти через Google
            </Button>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
              <span className="flex-shrink-0 mx-4 text-slate-400 text-sm">ИЛИ</span>
              <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
            </div>

            <Button fullWidth onClick={() => handleLogin('Гость', 5)}>
              Продолжить как Гость
            </Button>
            
            <p className="text-center text-xs text-slate-400 mt-4">
              Нажимая "Продолжить", вы соглашаетесь с условиями использования.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  // --- LESSON VIEW ---
  if (view === 'LESSON') {
    return (
      <div className="h-full flex flex-col bg-white dark:bg-slate-900 overflow-hidden">
        {loading || !lessonContent ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-pulse">
            <div className="w-16 h-16 bg-brand-200 dark:bg-brand-800 rounded-full mb-4"></div>
            <h2 className="text-2xl font-bold text-slate-400 dark:text-slate-600">Генерируем знания...</h2>
            <p className="text-slate-400 dark:text-slate-500 mt-2">ИИ составляет персональный урок</p>
          </div>
        ) : (
          <LessonView 
            content={lessonContent} 
            onComplete={handleLessonComplete}
            onExit={() => setView('MAP')} 
          />
        )}
      </div>
    );
  }

  // --- MAIN LAYOUT (MAP / PROFILE / ETC) ---
  return (
    <div className="h-full flex flex-col bg-brand-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {/* HEADER */}
      <header className="bg-white dark:bg-slate-800 border-b-2 border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative">
            <button onClick={handleSantaClick} className="text-2xl hover:scale-110 transition-transform cursor-pointer">
              🎅
            </button>
            {showSantaMsg && (
              <div className="absolute top-10 left-0 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap animate-bounce z-50 shadow-lg">
                С Новым Годом! 🎄
              </div>
            )}
          </div>
          
          <div className="relative">
            <button 
              onClick={toggleSubjectMenu}
              className="flex items-center gap-2 font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 px-3 py-1 rounded-xl transition-colors"
            >
              <div className="w-8 h-5 bg-brand-200 dark:bg-brand-700 rounded overflow-hidden relative border border-slate-300 dark:border-slate-600">
                <div className="absolute inset-0 flex items-center justify-center text-[10px]">🇷🇺</div>
              </div>
              <span className="uppercase tracking-wide text-sm">{user?.selectedSubject || 'Предмет'}</span>
            </button>
            
            {showSubjectMenu && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-2 z-50">
                 {Object.values(Subject).map((sub) => (
                   <button 
                     key={sub}
                     onClick={() => handleSelectSubject(sub)}
                     className="w-full text-left px-4 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 font-bold text-slate-600 dark:text-slate-300 transition-colors"
                   >
                     {sub}
                   </button>
                 ))}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-orange-500 font-bold bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full border border-orange-100 dark:border-orange-800">
            <Flame className={`w-5 h-5 ${user?.streak && user.streak > 0 ? 'fill-orange-500 animate-pulse' : ''}`} />
            <span>{user?.streak}</span>
          </div>
          <div className="flex items-center gap-1.5 text-yellow-500 font-bold bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1 rounded-full border border-yellow-100 dark:border-yellow-800">
            <Coins className="w-5 h-5 fill-yellow-500" />
            <span>{user?.coins}</span>
          </div>
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
            {darkMode ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto no-scrollbar pb-24 mx-auto w-full">
        {view === 'MAP' && user && renderMap()}

        {view === 'PROFILE' && user && (
          <div className="p-6 space-y-6 max-w-2xl mx-auto">
            <div className="flex items-center gap-6 mb-8">
              <div className="relative group">
                <div className="w-24 h-24 bg-brand-100 dark:bg-brand-900 rounded-full border-4 border-white dark:border-slate-700 shadow-xl flex items-center justify-center text-6xl cursor-pointer hover:scale-105 transition-transform" onClick={() => setShowAvatarPicker(true)}>
                  {user.avatar}
                </div>
                <div className="absolute bottom-0 right-0 bg-brand-500 p-1.5 rounded-full border-2 border-white dark:border-slate-800">
                   <Gamepad2 className="w-4 h-4 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-800 dark:text-white">{user.username}</h2>
                <p className="text-slate-500 dark:text-slate-400 font-bold">{user.grade} класс • {user.xp} XP</p>
                <button className="text-sm text-brand-500 font-bold mt-1 hover:underline" onClick={() => setShowAvatarPicker(true)}>Изменить аватар</button>
              </div>
              <div className="ml-auto">
                 {/* Dancing Santa Animation */}
                 <div className="text-5xl animate-dance cursor-pointer hover:scale-110 transition-transform" onClick={handleSantaClick} title="С Новым Годом!">🎅</div>
              </div>
            </div>

            <Card className="mb-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-500" />
                Статистика
              </h3>
              <div className="flex justify-between text-center mb-6">
                 <div>
                   <div className="text-2xl font-black text-brand-500">{user.streak}</div>
                   <div className="text-xs font-bold text-slate-400 uppercase">Дней подряд</div>
                 </div>
                 <div>
                   <div className="text-2xl font-black text-yellow-500">{user.coins}</div>
                   <div className="text-xs font-bold text-slate-400 uppercase">Монет</div>
                 </div>
                 <div>
                   <div className="text-2xl font-black text-purple-500">{user.completedLevels.length}</div>
                   <div className="text-xs font-bold text-slate-400 uppercase">Уроков</div>
                 </div>
              </div>
              
              {/* Better XP Graph */}
              <div className="h-48 w-full mt-4">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={[
                     {day: 'Пн', xp: 20}, {day: 'Вт', xp: 45}, {day: 'Ср', xp: 30}, 
                     {day: 'Чт', xp: user.xp > 100 ? 50 : 10}, {day: 'Пт', xp: user.xp > 150 ? 60 : 15}, 
                     {day: 'Сб', xp: 80}, {day: 'Вс', xp: 40}
                   ]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" opacity={0.3} />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                      <Tooltip 
                        contentStyle={{backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', color: '#fff'}}
                        itemStyle={{color: '#38bdf8'}}
                        cursor={{fill: 'rgba(255,255,255,0.05)'}}
                      />
                      <Bar dataKey="xp" radius={[4, 4, 0, 0]}>
                        {
                          [0,1,2,3,4,5,6].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 5 ? '#f59e0b' : '#38bdf8'} />
                          ))
                        }
                      </Bar>
                   </BarChart>
                 </ResponsiveContainer>
              </div>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <ShopItem 
                title="Заморозка" 
                price={200} 
                icon={<Snowflake className="w-8 h-8 text-blue-400" />}
                description="Сохрани стрик при пропуске"
                bought={user.hasStreakFreeze}
                onBuy={() => buyItem(200, 'freeze')}
              />
              <ShopItem 
                title="Новый Аватар" 
                price={50} 
                icon={<Smile className="w-8 h-8 text-pink-400" />}
                description="Выбери новый эмодзи"
                bought={false}
                onBuy={() => buyItem(50, 'avatar')}
              />
            </div>
            
            <Button 
              variant="outline" 
              fullWidth 
              className="mt-8 text-red-500 hover:bg-red-50 border-red-200 dark:border-red-900 dark:hover:bg-red-900/20"
              onClick={() => {
                localStorage.removeItem('histolingo_user');
                setUser(null);
                setView('WELCOME');
              }}
            >
              <LogOut className="w-5 h-5 mr-2" />
              Выйти из аккаунта
            </Button>
          </div>
        )}

        {view === 'TEXTBOOKS' && user && (
          <div className="p-6 max-w-2xl mx-auto">
             <div className="mb-6 flex items-center gap-3">
               <Library className="w-8 h-8 text-brand-500" />
               <h2 className="text-2xl font-black text-slate-800 dark:text-white">Доп. Материалы</h2>
             </div>
             
             <div className="space-y-4">
               {EXTRA_MATERIALS_DATA.map(material => (
                 <button 
                   key={material.id}
                   onClick={() => setActiveMaterial(material)}
                   className="w-full text-left bg-white dark:bg-slate-800 p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md hover:border-brand-400 dark:hover:border-brand-600 transition-all flex flex-col gap-2 group"
                 >
                    <div className="flex justify-between items-start w-full">
                      <h3 className="font-bold text-lg text-slate-800 dark:text-white group-hover:text-brand-500 transition-colors">{material.title}</h3>
                      <Scroll className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-brand-400" />
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2">{material.preview}</p>
                 </button>
               ))}
             </div>
          </div>
        )}

        {view === 'ALL_PROGRESS' && user && (
          <div className="p-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <MapIcon className="w-8 h-8 text-brand-500" />
              Мой Прогресс
            </h2>
            <div className="space-y-4">
              {BASE_HISTORY_LEVELS.filter(l => !l.isPractice).map((level) => {
                const isCompleted = user.completedLevels.includes(level.id);
                return (
                  <Card key={level.id} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      <div className={`text-2xl ${isCompleted ? 'grayscale-0' : 'grayscale opacity-50'}`}>
                        {level.icon}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-100">{level.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{level.topic}</p>
                      </div>
                    </div>
                    {isCompleted ? (
                      <Check className="w-6 h-6 text-green-500" />
                    ) : (
                      <div className="w-6 h-6 rounded-full border-2 border-slate-200 dark:border-slate-600"></div>
                    )}
                  </Card>
                )
              })}
            </div>
          </div>
        )}

        {view === 'AI_GUIDANCE' && (
           <div className="p-6 min-h-full flex flex-col max-w-2xl mx-auto">
             <div className="mb-6">
               <h2 className="text-2xl font-black mb-2 text-slate-800 dark:text-white flex items-center gap-3">
                 <BrainCircuit className="w-8 h-8 text-purple-500" />
                 ИИ Наставник
               </h2>
               <p className="text-slate-500 dark:text-slate-400">Персональный помощник в обучении</p>
             </div>

             <div className="grid gap-4 mb-8">
               <AICard 
                 title="Помочь с изучением" 
                 desc="Разбор сложных тем и решение задач"
                 icon={<BookOpen className="w-6 h-6 text-blue-500" />}
                 onClick={() => alert("Функция 'Помощь с изучением' в разработке!")}
               />
               <AICard 
                 title="Профориентация" 
                 desc="Узнай свои сильные стороны"
                 icon={<Briefcase className="w-6 h-6 text-green-500" />}
                 onClick={() => alert("Функция 'Профориентация' в разработке!")}
               />
               <AICard 
                 title="Универсальный профиль" 
                 desc="Единый паспорт твоих навыков"
                 icon={<Globe className="w-6 h-6 text-orange-500" />}
                 onClick={() => alert("Функция 'Универсальный профиль' в разработке!")}
               />
             </div>

             <div className="mt-auto">
                <Button 
                  variant="outline" 
                  fullWidth 
                  className="gap-3 border-dashed !border-slate-300 dark:!border-slate-600 hover:bg-brand-50 dark:hover:bg-slate-800"
                  onClick={() => alert("Связываемся с поддержкой...")}
                >
                  <Headphones className="w-5 h-5 text-slate-400" />
                  Тех. поддержка
                </Button>
             </div>
           </div>
        )}
      </main>

      {/* MOBILE NAV - FIXED GRID */}
      <nav className="fixed bottom-0 left-0 w-full bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 pb-safe z-30">
        <div className="grid grid-cols-5 h-16 items-center">
          <NavBtn icon={<MapIcon />} label="Уроки" active={view === 'MAP'} onClick={() => setView('MAP')} />
          <NavBtn icon={<BarChartIcon />} label="Прогресс" active={view === 'ALL_PROGRESS'} onClick={() => setView('ALL_PROGRESS')} />
          <NavBtn icon={<Library />} label="Доп. мат." active={view === 'TEXTBOOKS'} onClick={() => setView('TEXTBOOKS')} />
          <NavBtn icon={<BrainCircuit />} label="AI" active={view === 'AI_GUIDANCE'} onClick={() => setView('AI_GUIDANCE')} />
          <NavBtn icon={<UserIcon />} label="Профиль" active={view === 'PROFILE'} onClick={() => setView('PROFILE')} />
        </div>
      </nav>

      {/* AVATAR PICKER MODAL */}
      {showAvatarPicker && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
           <Card className="w-full max-w-sm max-h-[80vh] overflow-y-auto">
             <div className="flex justify-between items-center mb-4">
               <h3 className="text-xl font-bold">Выбери Аватар</h3>
               <button onClick={() => setShowAvatarPicker(false)}><X className="w-6 h-6" /></button>
             </div>
             <div className="grid grid-cols-4 gap-4">
               {AVATAR_OPTIONS.map(emoji => (
                 <button 
                   key={emoji}
                   className="text-4xl p-4 bg-slate-50 dark:bg-slate-700 rounded-2xl hover:scale-110 transition-transform hover:bg-brand-100 dark:hover:bg-slate-600"
                   onClick={() => selectAvatar(emoji)}
                 >
                   {emoji}
                 </button>
               ))}
             </div>
           </Card>
        </div>
      )}

      {/* EXTRA MATERIAL DETAIL MODAL */}
      {activeMaterial && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
           <Card className="w-full max-w-md max-h-[85vh] flex flex-col relative overflow-hidden">
             <button 
               onClick={() => setActiveMaterial(null)}
               className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors z-10"
             >
               <X className="w-5 h-5 text-slate-500 dark:text-slate-300" />
             </button>
             
             <div className="overflow-y-auto p-2 no-scrollbar">
                <div className="w-16 h-16 bg-brand-100 dark:bg-brand-900 rounded-2xl flex items-center justify-center mb-6 text-brand-500">
                  <Scroll className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2">{activeMaterial.title}</h2>
                <div className="w-12 h-1 bg-brand-500 rounded-full mb-6"></div>
                <div className="prose dark:prose-invert text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeMaterial.content}
                </div>
             </div>
             
             <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700">
               <Button fullWidth onClick={() => setActiveMaterial(null)}>Понятно</Button>
             </div>
           </Card>
        </div>
      )}

    </div>
  );
}

// --- SUB COMPONENTS ---

const NavBtn: React.FC<{ icon: React.ReactNode, label: string, active: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center h-full gap-1 transition-colors relative ${active ? 'text-brand-500 dark:text-brand-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
  >
    {active && <div className="absolute top-0 w-8 h-1 bg-brand-500 rounded-b-full"></div>}
    <div className="w-6 h-6 [&>svg]:w-full [&>svg]:h-full">{icon}</div>
    <span className="text-[9px] font-bold uppercase tracking-wide">{label}</span>
  </button>
);

const ShopItem: React.FC<{ title: string, price: number, icon: React.ReactNode, description: string, bought: boolean, onBuy: () => void }> = ({ title, price, icon, description, bought, onBuy }) => (
  <Card className="flex flex-col items-center text-center p-4 !border-b-4 active:!border-b-2 active:translate-y-[2px] transition-all cursor-pointer h-full justify-between" onClick={onBuy}>
    <div className="mb-2">{icon}</div>
    <div>
      <h4 className="font-bold text-slate-800 dark:text-white leading-tight">{title}</h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-3 leading-snug">{description}</p>
    </div>
    <Button 
      size="sm" 
      fullWidth 
      variant={bought ? 'ghost' : 'secondary'} 
      disabled={bought}
      className={bought ? 'bg-slate-100 dark:bg-slate-700 text-slate-400 !shadow-none' : ''}
    >
      {bought ? 'Куплено' : <span className="flex items-center gap-1">{price} <Coins className="w-3 h-3" /></span>}
    </Button>
  </Card>
);

const AICard: React.FC<{ title: string, desc: string, icon: React.ReactNode, onClick: () => void }> = ({ title, desc, icon, onClick }) => (
  <button onClick={onClick} className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex items-center gap-4 hover:border-brand-300 dark:hover:border-slate-500 transition-colors shadow-sm text-left group">
    <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <div>
      <h3 className="font-bold text-slate-800 dark:text-white text-lg">{title}</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{desc}</p>
    </div>
  </button>
);

const LevelNodeItem: React.FC<{ level: LevelNode, status: 'locked' | 'current' | 'completed', onClick: () => void }> = ({ level, status, onClick }) => {
  const getStyles = () => {
    switch (status) {
      case 'completed': return 'bg-brand-500 border-brand-600 shadow-brand-700';
      case 'current': return 'bg-accent-500 border-accent-600 shadow-accent-700 animate-pulse-fast ring-4 ring-accent-200 dark:ring-accent-900';
      case 'locked': return 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 shadow-slate-400 dark:shadow-slate-900 cursor-not-allowed';
    }
  };

  const getIcon = () => {
    if (status === 'completed') return <Check className="w-8 h-8 text-white stroke-[4]" />;
    if (status === 'locked') return <Lock className="w-6 h-6 text-slate-400" />;
    return <div className="text-3xl">{level.icon}</div>;
  };

  return (
    <div className={`relative flex flex-col items-center gap-2 group`}>
      <button 
        onClick={onClick}
        disabled={status === 'locked'}
        className={`w-20 h-20 rounded-full flex items-center justify-center border-b-[6px] transition-all active:border-b-0 active:translate-y-[6px] ${getStyles()}`}
      >
        {getIcon()}
        
        {/* Star Crown for Practice Nodes */}
        {level.isPractice && status !== 'locked' && (
           <div className="absolute -top-6 text-2xl animate-bounce">👑</div>
        )}
      </button>
      
      {/* Floating Label */}
      {status !== 'locked' && (
        <div className="absolute top-20 mt-2 bg-white dark:bg-slate-800 px-3 py-1 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none whitespace-nowrap">
           <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{level.title}</p>
        </div>
      )}
    </div>
  );
};

// --- QUIZ GAME VIEW ---
const LessonView: React.FC<{ content: LessonContent, onComplete: (c: number, x: number) => void, onExit: () => void }> = ({ content, onComplete, onExit }) => {
  const [step, setStep] = useState<'theory' | 'quiz' | 'result'>('theory');
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const handleOptionSelect = (idx: number) => {
    if (selectedOption !== null) return; // Block double click
    setSelectedOption(idx);
    
    const correct = idx === content.questions[qIndex].correctIndex;
    setIsCorrect(correct);
    if (!correct) setMistakes(m => m + 1);
  };

  const handleNext = () => {
    if (qIndex < content.questions.length - 1) {
      setQIndex(qIndex + 1);
      setSelectedOption(null);
      setIsCorrect(null);
    } else {
      setStep('result');
    }
  };

  const finish = () => {
    const coins = mistakes === 0 ? 20 : 10;
    const xp = mistakes === 0 ? 50 : 25;
    onComplete(coins, xp);
  };

  if (step === 'theory') {
    return (
      <div className="flex flex-col h-full relative">
        <div className="flex items-center justify-between p-4 border-b dark:border-slate-800">
           <button onClick={onExit}><X className="text-slate-400" /></button>
           <ProgressBar value={0} max={100} />
           <div className="w-6"></div>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
           <h1 className="text-2xl font-black text-slate-800 dark:text-white mb-4">{content.title}</h1>
           <div className="prose dark:prose-invert max-w-none text-lg leading-relaxed">
             {content.theory}
           </div>
        </div>
        <div className="p-4 border-t dark:border-slate-800">
          <Button fullWidth size="lg" onClick={() => setStep('quiz')}>К Тесту</Button>
        </div>
      </div>
    );
  }

  if (step === 'result') {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-6">
        <div className="w-32 h-32 bg-yellow-400 rounded-full flex items-center justify-center animate-bounce shadow-xl shadow-yellow-200 dark:shadow-none">
           <Trophy className="w-16 h-16 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-black text-brand-600 dark:text-brand-400 mb-2">Урок Пройден!</h2>
          <p className="text-slate-500 font-bold">Ты отлично справился.</p>
        </div>
        
        <div className="flex gap-4 w-full max-w-xs">
           <div className="flex-1 bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-2xl border-2 border-yellow-200 dark:border-yellow-800">
              <div className="text-sm font-bold text-yellow-600 dark:text-yellow-400 uppercase">Монеты</div>
              <div className="text-3xl font-black text-yellow-500">+{mistakes === 0 ? 20 : 10}</div>
           </div>
           <div className="flex-1 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl border-2 border-blue-200 dark:border-blue-800">
              <div className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase">Опыт</div>
              <div className="text-3xl font-black text-blue-500">+{mistakes === 0 ? 50 : 25}</div>
           </div>
        </div>

        <Button fullWidth size="lg" onClick={finish} className="max-w-xs">Продолжить</Button>
      </div>
    );
  }

  // QUIZ STEP
  const question = content.questions[qIndex];
  const progress = ((qIndex) / content.questions.length) * 100;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 flex items-center gap-4">
        <button onClick={onExit}><X className="text-slate-400" /></button>
        <ProgressBar value={progress} max={100} />
        <div className="flex items-center gap-1 text-red-500 font-bold">
           <div className="w-6 text-center">{mistakes > 0 ? '💔' : '❤️'}</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-center max-w-lg mx-auto w-full">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-8 text-center">{question.question}</h2>
        
        <div className="space-y-3">
          {question.options.map((opt, idx) => {
             let stateStyles = "bg-white dark:bg-slate-800 border-b-4 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700";
             if (selectedOption === idx) {
               if (isCorrect) stateStyles = "bg-green-100 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-300";
               else stateStyles = "bg-red-100 dark:bg-red-900/30 border-red-500 text-red-700 dark:text-red-300";
             } else if (selectedOption !== null && idx === question.correctIndex) {
               stateStyles = "bg-white dark:bg-slate-800 border-green-500 text-green-600"; // Show correct answer if wrong selected
             }

             return (
               <button
                 key={idx}
                 onClick={() => handleOptionSelect(idx)}
                 disabled={selectedOption !== null}
                 className={`w-full p-4 rounded-xl border-2 text-left font-bold transition-all text-slate-600 dark:text-slate-200 ${stateStyles}`}
               >
                 {opt}
               </button>
             )
          })}
        </div>
      </div>

      <div className={`p-4 border-t-2 ${isCorrect === true ? 'bg-green-100 border-green-200 dark:bg-green-900 dark:border-green-800' : isCorrect === false ? 'bg-red-100 border-red-200 dark:bg-red-900 dark:border-red-800' : 'bg-white dark:bg-slate-900 dark:border-slate-800'}`}>
         {selectedOption !== null ? (
           <div className="max-w-lg mx-auto">
             <div className="mb-4 font-bold flex gap-2 items-center">
               {isCorrect ? <><Check className="text-green-600"/> <span className="text-green-700 dark:text-green-300">Правильно!</span></> : <><X className="text-red-600"/> <span className="text-red-700 dark:text-red-300">Неверно: {question.explanation}</span></>}
             </div>
             <Button fullWidth variant={isCorrect ? 'primary' : 'danger'} onClick={handleNext}>
               {qIndex === content.questions.length - 1 ? 'Завершить' : 'Далее'}
             </Button>
           </div>
         ) : (
           <div className="max-w-lg mx-auto">
             <Button fullWidth disabled>Выбери ответ</Button>
           </div>
         )}
      </div>
    </div>
  );
};

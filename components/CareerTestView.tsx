
import React, { useState, useEffect } from 'react';
import { generateCareerQuestions, analyzeCareerAnswers } from '../services/geminiService';
import { CareerQuestion, CareerResult } from '../types';
import { Card, Button, ProgressBar } from './ui/Common';
import { BrainCircuit, Check, Briefcase, List, ArrowRight, Loader2 } from 'lucide-react';

export const CareerTestView: React.FC<{ onExit: () => void }> = ({ onExit }) => {
    const [loading, setLoading] = useState(true);
    const [questions, setQuestions] = useState<CareerQuestion[]>([]);
    const [currentQIndex, setCurrentQIndex] = useState(0);
    const [answers, setAnswers] = useState<number[]>([]);
    const [result, setResult] = useState<CareerResult | null>(null);
    const [analyzing, setAnalyzing] = useState(false);

    useEffect(() => {
        loadQuestions();
    }, []);

    const loadQuestions = async () => {
        setLoading(true);
        const qs = await generateCareerQuestions();
        setQuestions(qs);
        setLoading(false);
    };

    const handleAnswer = async (optionIndex: number) => {
        const newAnswers = [...answers, optionIndex];
        setAnswers(newAnswers);

        if (currentQIndex < questions.length - 1) {
            setCurrentQIndex(currentQIndex + 1);
        } else {
            // Analyze
            setAnalyzing(true);
            const res = await analyzeCareerAnswers(questions, newAnswers);
            setResult(res);
            setAnalyzing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-96 text-center animate-fade-in">
                <Loader2 className="w-16 h-16 text-brand-500 animate-spin mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Подбираем вопросы...</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2">ИИ составляет персональный тест</p>
            </div>
        );
    }

    if (result) {
        return (
            <div className="max-w-2xl mx-auto p-4 animate-fade-in pb-24">
                <div className="flex items-center gap-3 mb-6">
                    <Button variant="ghost" onClick={onExit} className="!p-2"><ArrowRight className="rotate-180 w-6 h-6" /></Button>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Твой Результат</h1>
                </div>

                <Card className="p-8 border-brand-200 dark:border-brand-900 bg-gradient-to-br from-white to-brand-50 dark:from-slate-800 dark:to-slate-900">
                    <div className="flex flex-col items-center text-center">
                        <div className="w-24 h-24 bg-brand-100 dark:bg-brand-900 rounded-full flex items-center justify-center mb-6 shadow-inner">
                            <Briefcase className="w-12 h-12 text-brand-600 dark:text-brand-400" />
                        </div>
                        <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-accent-500 mb-4">
                            {result.profession}
                        </h2>
                        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
                            {result.description}
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-white dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                            <h3 className="flex items-center gap-2 font-bold text-slate-800 dark:text-white mb-4">
                                <BrainCircuit className="w-5 h-5 text-accent-500" />
                                Ключевые Навыки
                            </h3>
                            <ul className="space-y-2">
                                {result.skills.map((skill, i) => (
                                    <li key={i} className="flex items-start gap-2 text-slate-600 dark:text-slate-400 text-sm">
                                        <Check className="w-4 h-4 text-green-500 mt-1 shrink-0" />
                                        {skill}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-white dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                            <h3 className="flex items-center gap-2 font-bold text-slate-800 dark:text-white mb-4">
                                <List className="w-5 h-5 text-brand-500" />
                                План Развития
                            </h3>
                            <ul className="space-y-3">
                                {result.roadmap.map((step, i) => (
                                    <li key={i} className="flex gap-3 text-sm">
                                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900 text-brand-700 dark:text-brand-300 font-bold text-xs shrink-0">
                                            {i + 1}
                                        </span>
                                        <span className="text-slate-600 dark:text-slate-400">{step}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <Button fullWidth size="lg" className="mt-8" onClick={onExit}>
                        Вернуться на карту
                    </Button>
                </Card>
            </div>
        );
    }

    if (analyzing) {
        return (
            <div className="flex flex-col items-center justify-center h-96 text-center animate-fade-in">
                <Loader2 className="w-16 h-16 text-accent-500 animate-spin mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Анализируем ответы...</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2">ИИ ищет идеальную профессию для тебя</p>
            </div>
        );
    }

    const question = questions[currentQIndex];

    return (
        <div className="max-w-xl mx-auto p-4 animate-fade-in pb-24">
            <div className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={onExit} className="!p-2"><ArrowRight className="rotate-180 w-6 h-6" /></Button>
                <div className="flex-1 mx-4">
                    <div className="flex justify-between text-xs font-bold text-slate-400 mb-2">
                        <span>ВОПРОС {currentQIndex + 1}</span>
                        <span>{questions.length}</span>
                    </div>
                    <ProgressBar progress={((currentQIndex) / questions.length) * 100} className="h-4" />
                </div>
            </div>

            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-8 text-center leading-tight">
                {question.question}
            </h2>

            <div className="space-y-4">
                {question.options.map((option, idx) => (
                    <button
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        className="w-full p-4 text-left rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-brand-400 dark:hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-slate-700 transition-all group active:scale-[0.98]"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center text-slate-400 font-bold group-hover:border-brand-400 group-hover:text-brand-500 transition-colors">
                                {String.fromCharCode(65 + idx)}
                            </div>
                            <span className="text-lg font-medium text-slate-700 dark:text-slate-200">{option}</span>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

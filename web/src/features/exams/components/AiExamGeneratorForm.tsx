'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { SKILL_STYLE } from '@/features/exams/constants';
import type {
  ExamCertType,
  ExamLevelId,
  ExamLevelMeta,
  ExamSkill,
} from '@/lib/exam-types';

interface Props {
  cert: ExamCertType;
  levels: ExamLevelMeta[];
  skills: ExamSkill[];
  defaultLevel: ExamLevelId;
  generating: boolean;
  isVi: boolean;
  onClose: () => void;
  onGenerate: (payload: {
    cert: ExamCertType;
    level: ExamLevelId;
    skill: ExamSkill;
    topic: string;
  }) => Promise<void> | void;
}

export function AiExamGeneratorForm({
  cert,
  levels,
  skills,
  defaultLevel,
  generating,
  isVi,
  onClose,
  onGenerate,
}: Props) {
  const [level, setLevel] = useState<ExamLevelId>(defaultLevel);
  const [skill, setSkill] = useState<ExamSkill>(skills[0] ?? 'reading');
  const [topic, setTopic] = useState('');

  useEffect(() => {
    setLevel(defaultLevel);
  }, [defaultLevel]);

  useEffect(() => {
    if (!skills.includes(skill)) {
      setSkill(skills[0] ?? 'reading');
    }
  }, [skills, skill]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || generating) return;
    void onGenerate({ cert, level, skill, topic: topic.trim() });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-amber-50/80 border border-amber-200 p-5 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-600" />
          <h3 className="text-sm font-extrabold text-slate-900">
            {isVi
              ? `Tạo Đề Luyện Thi ${cert.toUpperCase()} Bằng AI Theo Chủ Đề`
              : `Generate Custom ${cert.toUpperCase()} Mini Test with AI`}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          {isVi ? 'Đóng' : 'Close'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-3">
          <label className="block text-[11px] font-bold text-slate-600 mb-1">
            {isVi ? 'Cấp độ' : 'Level'}
          </label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as ExamLevelId)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
          >
            {levels.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {isVi ? lvl.labelVi : lvl.labelEn}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="block text-[11px] font-bold text-slate-600 mb-1">
            {isVi ? 'Kỹ năng' : 'Skill'}
          </label>
          <select
            value={skill}
            onChange={(e) => setSkill(e.target.value as ExamSkill)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
          >
            {skills.map((sk) => (
              <option key={sk} value={sk}>
                {isVi ? SKILL_STYLE[sk].labelVi : SKILL_STYLE[sk].labelEn}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label className="block text-[11px] font-bold text-slate-600 mb-1">
            {isVi ? 'Chủ đề bạn muốn luyện' : 'Custom Topic'}
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            placeholder={
              cert === 'jlpt'
                ? 'VD: 温泉旅行, 電車マナー, 日本の就職活動...'
                : cert === 'hsk'
                  ? 'VD: 高铁出行, 网上购物, 中国茶文化...'
                  : 'e.g., Electric Vehicles, Space Tourism, Healthcare...'
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          />
        </div>

        <div className="md:col-span-2 flex items-end">
          <button
            type="submit"
            disabled={generating || !topic.trim()}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="h-3.5 w-3.5" />
            )}
            {generating
              ? isVi
                ? 'Đang tạo...'
                : 'Creating...'
              : isVi
                ? 'Tạo & Thi Ngay'
                : 'Create & Start'}
          </button>
        </div>
      </div>
    </form>
  );
}


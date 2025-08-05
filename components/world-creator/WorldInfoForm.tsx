import React, { useState } from 'react';
import { WorldCreationState, NarrativePerspective } from '../../types';
import FormSection from './FormSection';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';
import ToggleSwitch from '../ui/ToggleSwitch';
import { useSettings } from '../../hooks/useSettings';
import { SparklesIcon } from '../icons/SparklesIcon';
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from '@google/genai';

interface WorldInfoFormProps {
    state: WorldCreationState;
    setState: React.Dispatch<React.SetStateAction<WorldCreationState>>;
    settingsHook: ReturnType<typeof useSettings>;
}

const WorldInfoForm: React.FC<WorldInfoFormProps> = ({ state, setState, settingsHook }) => {
    const [isLoading, setIsLoading] = useState(false);
    const { geminiService } = settingsHook;

    const handleGenerateDescription = async () => {
        if (!geminiService || !state.genre) {
            alert("Vui lòng nhập thể loại vị diện trước khi tạo.");
            return;
        }
        setIsLoading(true);

        let promptIntro = `Dựa trên thể loại "${state.genre}"`;
        if (state.description) {
          promptIntro += ` và phát triển từ ý tưởng ban đầu sau đây: "${state.description}"`;
        }
        promptIntro += `, hãy xây dựng một thế giới chi tiết.`;
        
        const basePrompt = `${promptIntro} Cần bao gồm:

- Tên thế giới: Một cái tên có ý nghĩa, gợi lên đặc trưng của thế giới.
- Tổng quan: Mô tả khái quát về thế giới (ví dụ: đang ở trong thời kỳ chiến tranh, thịnh vượng, hay suy tàn).
- Cấu trúc xã hội và chính trị: Các thế lực chính, hệ thống cai trị, và mối quan hệ giữa các phe phái.
- Đặc trưng địa lý và văn hóa: Những vùng đất đặc biệt, các chủng tộc sinh sống, và phong tục tập quán nổi bật.
- Yếu tố đặc biệt: Một yếu tố độc đáo của thế giới (ví dụ: một loại ma thuật hiếm, một bí mật cổ xưa).

Hãy viết một đoạn văn mạch lạc, kết hợp các yếu-tố trên để tạo nên một bối cảnh hấp dẫn và có tính sáng tạo.`;

        let prompt = basePrompt;
        if (state.isNsfw) {
            prompt += "\n\nQuan trọng: Vì đây là thế giới 18+, hãy lồng ghép các yếu tố trưởng thành, nhục dục, hoặc bạo lực một cách tự nhiên vào các khía cạnh trên (ví dụ: một xã hội tôn thờ khoái lạc, một phe phái chính trị tàn bạo, các phong tục văn hóa nhạy cảm).";
        }
        
        try {
            const safetySettings = state.isNsfw ? [
                { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
            ] : [];

            const response = await geminiService.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    safetySettings: safetySettings,
                },
            });
            const text = response.text;
            setState(s => ({ ...s, description: text }));
        } catch (error) {
            console.error("Error generating world description:", error);
            alert("Đã xảy ra lỗi khi tạo mô tả. Vui lòng thử lại.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <FormSection title="Thông Tin Vị Diện" description="Đặt nền móng cho thế giới mà bạn sắp thống trị.">
            <InputField
                label="Thể loại Vị Diện"
                id="genre"
                placeholder="VD: Tiên hiệp, Tận thế, Hoan dâm thế giới..."
                value={state.genre}
                onChange={e => setState(s => ({ ...s, genre: e.target.value }))}
            />
            <div>
                <label htmlFor="narrative-perspective" className="block text-sm font-medium text-[#e8dff5] mb-2">Ngôi kể</label>
                <select
                    id="narrative-perspective"
                    value={state.narrativePerspective}
                    onChange={e => setState(s => ({ ...s, narrativePerspective: e.target.value as NarrativePerspective }))}
                    className="w-full px-4 py-3 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white placeholder:text-[#a08cb6]/50 focus:outline-none focus:ring-2 focus:ring-[#e02585] focus:border-[#e02585] transition-all"
                >
                    <option value="Ngôi thứ ba Giới hạn">Ngôi thứ ba Giới hạn</option>
                    <option value="Ngôi thứ hai">Ngôi thứ hai</option>
                    <option value="Ngôi thứ ba Toàn tri">Ngôi thứ ba Toàn tri</option>
                </select>
                <p className="text-xs text-[#a08cb6] mt-2">Chọn phong cách kể chuyện của AI. "Ngôi thứ ba Giới hạn" được khuyến khích để có trải nghiệm nhập vai tốt nhất.</p>
            </div>
            <TextareaField
                label="Mô tả Bối Cảnh"
                id="description"
                placeholder="Mô tả chi tiết về bối cảnh, lịch sử, các thế lực chính... hoặc để AI hỗ trợ."
                value={state.description}
                onChange={e => setState(s => ({ ...s, description: e.target.value }))}
                rows={5}
                button={
                    <button onClick={handleGenerateDescription} disabled={isLoading} className="absolute bottom-3 right-3 text-[#a08cb6] hover:text-[#e02585] disabled:text-gray-500 transition-colors p-1 rounded-full bg-black/20 hover:bg-black/40">
                       <SparklesIcon isLoading={isLoading} />
                    </button>
                }
            />
            <ToggleSwitch
                label="Chế độ 18+ (NSFW)"
                id="nsfw-toggle"
                enabled={state.isNsfw}
                setEnabled={enabled => setState(s => ({ ...s, isNsfw: enabled }))}
                description="Cốt truyện sẽ chứa các tình huống và mô tả tình dục không che đậy."
            />
        </FormSection>
    )
}

export default WorldInfoForm;

import React, { useState, useCallback } from 'react';
import { generateFutureImage } from './services/geminiService';

const PhotoIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
    </svg>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.562L16.25 21.75l-.648-1.188a2.25 2.25 0 00-1.423-1.423L12.938 18l1.188-.648a2.25 2.25 0 001.423-1.423L16.25 15l.648 1.188a2.25 2.25 0 001.423 1.423L19.5 18l-1.188.648a2.25 2.25 0 00-1.423 1.423z" />
    </svg>
);

const Loader: React.FC = () => (
    <div className="flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-violet-400"></div>
        <p className="text-slate-300 text-lg">AI가 당신의 미래를 그리고 있습니다...</p>
        <p className="text-slate-400 text-sm">잠시만 기다려주세요. 최대 1분 정도 소요될 수 있습니다.</p>
    </div>
);


const App: React.FC = () => {
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [futureImage, setFutureImage] = useState<string | null>(null);
    const [years, setYears] = useState<number>(30);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                setError('이미지 파일(jpg, png, webp 등)만 업로드할 수 있습니다.');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setOriginalImage(reader.result as string);
                setFutureImage(null);
                setError(null);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleGenerate = useCallback(async () => {
        if (!originalImage) {
            setError('먼저 이미지를 업로드해주세요.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setFutureImage(null);

        try {
            const parts = originalImage.split(',');
            if (parts.length !== 2) throw new Error("Invalid data URL format.");

            const header = parts[0];
            const base64Data = parts[1];
            const mimeTypeMatch = header.match(/:(.*?);/);
            
            if (!mimeTypeMatch || !mimeTypeMatch[1]) throw new Error("Could not determine mime type.");
            const mimeType = mimeTypeMatch[1];
            
            const generatedImageBase64 = await generateFutureImage(base64Data, mimeType, years);
            setFutureImage(`data:image/jpeg;base64,${generatedImageBase64}`);

        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : '알 수 없는 오류가 발생했습니다.';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, [originalImage, years]);

    return (
        <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col items-center p-4 sm:p-6 md:p-8">
            <header className="w-full max-w-5xl text-center mb-8">
                <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-violet-600">
                    AI 미래 얼굴 생성기
                </h1>
                <p className="mt-2 text-slate-400 text-lg">사진을 업로드하여 미래의 당신을 만나보세요.</p>
            </header>
            
            <main className="w-full max-w-5xl flex flex-col lg:flex-row gap-8">
                {/* Control Panel */}
                <div className="w-full lg:w-1/2 bg-slate-800/50 rounded-2xl p-6 border border-slate-700 shadow-lg flex flex-col">
                    <h2 className="text-2xl font-semibold mb-4 text-violet-300">1. 사진 업로드</h2>
                    <div className="flex-grow">
                        <label htmlFor="image-upload" className="cursor-pointer group">
                            <div className={`w-full aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center transition-colors ${originalImage ? 'border-violet-500' : 'border-slate-600 hover:border-violet-500'}`}>
                                {originalImage ? (
                                    <img src={originalImage} alt="Uploaded preview" className="w-full h-full object-cover rounded-lg" />
                                ) : (
                                    <div className="text-center text-slate-400 group-hover:text-violet-300 transition-colors">
                                        <PhotoIcon className="w-16 h-16 mx-auto mb-2" />
                                        <p className="font-semibold">클릭하여 이미지 선택</p>
                                        <p className="text-sm">또는 파일을 여기로 드래그하세요</p>
                                    </div>
                                )}
                            </div>
                        </label>
                        <input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </div>

                    <div className="mt-6">
                        <h2 className="text-2xl font-semibold mb-4 text-violet-300">2. 시간 설정</h2>
                        <label htmlFor="years-slider" className="block mb-2 font-medium text-slate-300">미래로 갈 년 수: <span className="text-violet-400 font-bold text-xl">{years}년</span></label>
                        <input
                            id="years-slider"
                            type="range"
                            min="10"
                            max="50"
                            step="5"
                            value={years}
                            onChange={(e) => setYears(parseInt(e.target.value, 10))}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-violet-500"
                        />
                         <div className="flex justify-between text-xs text-slate-400 mt-1">
                            <span>10년</span>
                            <span>30년</span>
                            <span>50년</span>
                        </div>
                    </div>

                    <div className="mt-8">
                        <button
                            onClick={handleGenerate}
                            disabled={!originalImage || isLoading}
                            className="w-full bg-gradient-to-r from-purple-500 to-violet-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center text-lg hover:from-purple-600 hover:to-violet-700 transition-all duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            <SparklesIcon className="w-6 h-6 mr-2" />
                            {isLoading ? '생성 중...' : '미래 모습 생성하기'}
                        </button>
                    </div>

                </div>

                {/* Result Panel */}
                <div className="w-full lg:w-1/2 bg-slate-800/50 rounded-2xl p-6 border border-slate-700 shadow-lg flex flex-col items-center justify-center aspect-square">
                    {error && (
                         <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative text-center" role="alert">
                            <strong className="font-bold">오류 발생!</strong>
                            <span className="block sm:inline ml-2">{error}</span>
                        </div>
                    )}

                    {!error && isLoading && <Loader />}
                    
                    {!error && !isLoading && !futureImage && (
                        <div className="text-center text-slate-500">
                             <SparklesIcon className="w-20 h-20 mx-auto mb-4 opacity-30" />
                            <h3 className="text-2xl font-semibold">미래의 모습</h3>
                            <p>당신의 미래 모습이 여기에 나타납니다.</p>
                        </div>
                    )}
                    
                    {!error && !isLoading && futureImage && (
                        <div className="w-full h-full flex flex-col">
                            <h2 className="text-2xl font-semibold mb-4 text-violet-300 text-center">{years}년 후 당신의 예상 모습</h2>
                            <div className="flex-grow w-full h-full rounded-lg overflow-hidden">
                                <img src={futureImage} alt="Generated future" className="w-full h-full object-cover"/>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default App;

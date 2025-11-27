import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FeatureCard } from "@/components/FeatureCard";
import { NavBar } from "@/components/NavBar";
import { UserInfoForm } from "@/components/UserInfoForm";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export default function Home() {
    const navigate = useNavigate();

    const {
        isAuthenticated
    } = useAuth();

    const [showForm, setShowForm] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [showLoginOption, setShowLoginOption] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1500);

        return () => clearTimeout(timer);
    }, []);

    const handleStartExperience = () => {
        const userData = JSON.parse(localStorage.getItem("userSkinData") || "null");
        const hasCompletedPriorities = userData && userData.priorities && userData.priorities.length === 7;

        if (!isAuthenticated) {
            setShowLoginOption(true);
        } else if (!hasCompletedPriorities) {
            setShowForm(true);
        } else {
            setIsLoading(true);

            setTimeout(() => {
                setIsLoading(false);
                toast.success("欢迎回来！您的个性化报告已准备就绪。");
            }, 1000);
        }
    };

    const handleLoginOption = (shouldLogin: boolean) => {
        setShowLoginOption(false);

        if (shouldLogin) {
            navigate("/auth");
        } else {
            setShowForm(true);
        }
    };

    const handleCompleteForm = (data: any) => {
        setIsLoading(true);

        setTimeout(() => {
            setIsLoading(false);
            setShowForm(false);
            localStorage.setItem("userSkinData", JSON.stringify(data));
            toast.success("信息提交成功！您的个性化报告已生成。");
        }, 2000);
    };

    const backgroundImage = "https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=Modern%20cosmetic%20laboratory%20with%20scientists%20working%20on%20skincare%20research%20with%20test%20tubes%20and%20microscopes%20in%20soft%20light%20environment&sign=ae0f36a21de29841befbb8e7d1e0c380";

    return (
        <div
            className="relative min-h-screen font-sans overflow-x-hidden bg-[#E8F5E9]">
            {}
            <div
                className="fixed inset-0 bg-cover bg-center opacity-10 z-0"
                style={{
                    backgroundImage: `url(${backgroundImage})`
                }} />
            <div className="relative z-10 flex flex-col min-h-screen pb-20">
                {}
                <section
                    className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
                    <motion.div
                        initial={{
                            opacity: 0,
                            y: 20
                        }}
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            duration: 0.8
                        }}
                        className="max-w-3xl mx-auto">
                        <h1 className="text-4xl md:text-5xl font-bold text-[#2E7D32] mb-6">SkinAI <span className="text-[#1B5E20]">智能肤质分析助手</span>
                        </h1>
                        <p
                            className="text-lg md:text-xl text-[#333] mb-10 max-w-2xl mx-auto"
                            style={{
                                fontSize: "18px"
                            }}>基于AI技术的个性化肤质分析与产品推荐系统，为您提供专业的护肤解决方案
                                          </p>
                        {}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                            <FeatureCard
                                icon="fa-clipboard-list"
                                title="个性化肤质分析"
                                description="基于您的肌肤数据，提供专业的肤质评估和护肤建议" />
                            <FeatureCard icon="fa-flask" title="成分安全分析" description="深入剖析化妆品成分，评估安全性与适用性" />
                            <FeatureCard icon="fa-robot" title="AI智能推荐" description="根据您的肌肤需求，精准推荐最适合的护肤产品" />
                        </div>
                        {}
                        <motion.button
                            whileHover={{
                                scale: 1.05
                            }}
                            whileTap={{
                                scale: 0.95
                            }}
                            onClick={handleStartExperience}
                            className="bg-[#4CAF50] hover:bg-[#388E3C] text-white font-bold py-4 px-8 rounded-full shadow-lg transition-all duration-300 text-lg">立即体验
                                          </motion.button>
                    </motion.div>
                </section>
                {}
                {showForm && <motion.div
                    initial={{
                        opacity: 0,
                        y: 20
                    }}
                    animate={{
                        opacity: 1,
                        y: 0
                    }}
                    exit={{
                        opacity: 0,
                        y: -20
                    }}
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <UserInfoForm
                            currentStep={currentStep}
                            setCurrentStep={setCurrentStep}
                            onComplete={handleCompleteForm}
                            onCancel={() => setShowForm(false)} />
                    </div>
                </motion.div>}
                {}
                {showLoginOption && <motion.div
                    initial={{
                        opacity: 0
                    }}
                    animate={{
                        opacity: 1
                    }}
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <motion.div
                        initial={{
                            scale: 0.9,
                            y: 20
                        }}
                        animate={{
                            scale: 1,
                            y: 0
                        }}
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                        <h2 className="text-2xl font-bold text-[#2E7D32] mb-4 text-center">开始体验</h2>
                        <p className="text-gray-700 mb-6 text-center">登录账号可以保存您的分析结果，获得更个性化的体验
                                            </p>
                        <div className="space-y-4">
                            <motion.button
                                whileHover={{
                                    scale: 1.02
                                }}
                                whileTap={{
                                    scale: 0.98
                                }}
                                onClick={() => handleLoginOption(true)}
                                className="w-full bg-[#4CAF50] hover:bg-[#388E3C] text-white font-bold py-3 px-4 rounded-lg shadow transition duration-200 transform hover:translate-y-[-2px]">登录
                                                  </motion.button>
                            <motion.button
                                whileHover={{
                                    scale: 1.02
                                }}
                                whileTap={{
                                    scale: 0.98
                                }}
                                onClick={() => handleLoginOption(false)}
                                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 px-4 rounded-lg shadow transition duration-200">暂时不登录
                                                  </motion.button>
                        </div>
                    </motion.div>
                </motion.div>}
                {}
                {isLoading && <motion.div
                    initial={{
                        opacity: 0
                    }}
                    animate={{
                        opacity: 1
                    }}
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-xl flex flex-col items-center">
                        <div
                            className="w-16 h-16 border-4 border-[#4CAF50] border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-lg text-[#2E7D32] font-medium">正在处理您的请求...</p>
                    </div>
                </motion.div>}
            </div>
            {}
            <NavBar />
        </div>
    );
}
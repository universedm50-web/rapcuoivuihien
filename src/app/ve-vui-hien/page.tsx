"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { CurtainReveal, MagneticButton, SplitTextReveal } from "@/components/motion/MotionPrimitives";
import { AnimatedCounter } from "@/components/motion/LuxuryEnhancements";
import { EditorialMedia } from "@/components/EditorialMedia";

const COMMITMENTS = [
  {
    icon: Clock,
    title: "Thi Công Đúng Giờ Tuyệt Đối",
    desc: "Mọi hạng mục rạp cưới, cổng hoa và bàn ghế đều hoàn thiện bàn giao trước giờ lễ từ 12 đến 24 giờ để gia đình thảnh thơi tiếp khách.",
  },
  {
    icon: ShieldCheck,
    title: "Đúng Mẫu 100% & An Toàn Kết Cấu",
    desc: "Khung giàn chịu lực chắc chắn, vải voan và khăn bàn giặt mới phẳng phiu, pháo sáng lạnh an toàn — hình sao, bàn giao thực tế đẹp đúng như vậy.",
  },
  {
    icon: HeartHandshake,
    title: "Minh Bạch Chi Phí — Người Bạn Đồng Hành",
    desc: "Dự toán rõ ràng từng hạng mục ngay từ đầu, khảo sát mặt bằng miễn phí và tận tâm xử lý mọi tình huống phát sinh trong ngày đại lễ.",
  },
];

export default function AboutPage() {
  const { cms } = useCms();
  const teamSectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: teamSectionRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [28, -28]);

  return (
    <div className="pt-28 pb-24 bg-[#FAF7F2]">
      {/* Section 1: Vertical Brand Logo & Brand Story */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Prominent Vertical Logo Plate */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col items-center justify-center rounded-[32px] border border-[#C59B6D]/45 bg-gradient-to-b from-[#FAF7F2] via-white to-[#F4EEE4] p-10 sm:p-14 shadow-sm"
          >
            <div className="relative flex flex-col items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-vertical-light.png"
                alt="Vui Hiền — Tổ Chức Sự Kiện (Logo đứng chính thức)"
                className="w-56 sm:w-64 h-auto object-contain"
              />
              <div className="mt-6 h-[1px] w-20 bg-[#C59B6D]/60" />
              <p className="mt-4 font-editorial italic text-lg text-[#6E635E] text-center">
                “Trọn chữ Tâm trong từng khung rạp, trọn chữ Tín trong ngày hạnh phúc.”
              </p>
            </div>
          </motion.div>

          {/* Brand Philosophy Story */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Câu Chuyện Thương Hiệu Vui Hiền</span>
            </div>

            <SplitTextReveal
              text="Không Chỉ Dựng Rạp — Chúng Tôi Là Người Bạn Đồng Hành Của Gia Đình"
              as="h1"
              immediate
              className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-[#3A322F]"
            />

            <p className="font-editorial italic text-xl sm:text-2xl leading-relaxed text-[#A67E52]">
              Khởi đầu từ tâm huyết làm nghề chỉn chu, Vui Hiền mang ngôn ngữ thẩm mỹ tinh tế của tiệc cưới tạp chí cao cấp đến ngay tại khoảng sân thân thương của mỗi gia đình.
            </p>

            <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#6E635E]">
              <p>
                Chúng tôi thấu hiểu rằng ngày cưới hay lễ trọng đại của gia đình chỉ diễn ra một lần trong đời, mang theo bao kỳ vọng của cha mẹ hai bên và niềm hạnh phúc của cô dâu chú rể. Đằng sau những lo toan về sân nhà hẹp, thời tiết nắng mưa hay ngân sách khó lường, gia đình cần một đơn vị đủ chuyên môn và đủ tận tâm để gánh vác trọn vẹn.
              </p>
              <p>
                Với hệ sinh thái hơn 10+ hạng mục tự chủ hoàn toàn tại kho vật tư riêng — từ rạp voan cao cấp, cổng hoa thiết kế, bàn ghế Tiffany đến âm thanh Line-Array, ánh sáng 3200K, MC và pháo sáng lạnh — Vui Hiền kiểm soát chặt chẽ từng chi tiết nhỏ nhất để giữ trọn lời hứa: <strong className="text-[#3A322F]">Đẹp như mẫu — Đúng từng giờ — Minh bạch từng khoản.</strong>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#C59B6D]/25">
              <div>
                <div className="font-display text-3xl text-[#C59B6D]">
                  <AnimatedCounter target={10} suffix="+" duration={1100} />
                </div>
                <div className="text-xs text-[#6E635E] mt-1">Hạng mục tự chủ tại kho</div>
              </div>
              <div>
                <div className="font-display text-3xl text-[#C59B6D]">
                  <AnimatedCounter target={500} suffix="+" duration={1500} />
                </div>
                <div className="text-xs text-[#6E635E] mt-1">Gia đình tin tưởng đồng hành</div>
              </div>
              <div>
                <div className="font-display text-3xl text-[#C59B6D]">
                  <AnimatedCounter target={100} suffix="%" duration={1300} />
                </div>
                <div className="text-xs text-[#6E635E] mt-1">Cam kết không phát sinh ẩn</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Three Ironclad Commitments */}
      <section className="py-20 bg-[#3A322F] text-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs uppercase tracking-[0.28em] text-[#DFC29D]">
              Triết Lý Làm Nghề
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl text-[#FAF7F2]">
              Ba Cam Kết Vàng Của Vui Hiền
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COMMITMENTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.75, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-3xl border border-[#C59B6D]/40 bg-[#292321]/85 p-7"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C59B6D]/50 bg-[#3A322F] text-[#DFC29D]">
                    <Icon className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <h3 className="mt-5 font-display text-xl text-[#FAF7F2]">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#FAF7F2]/75">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Team in Action (Parallax & Curtain Reveal) */}
      <section ref={teamSectionRef} className="py-24 lg:py-32 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <span className="text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
              Con Người Làm Nên Đẳng Cấp
            </span>
            <SplitTextReveal
              text="Đội Ngũ Kỹ Thuật, Thiết Kế & MC Thực Chiến"
              as="h2"
              className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-5xl text-[#3A322F]"
            />
          </div>
          <p className="font-editorial italic text-xl text-[#6E635E] max-w-md">
            Mỗi công trình hoàn mỹ đều đến từ đôi tay tỉ mỉ của đội ngũ tác nghiệp trực tiếp tại hiện trường.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {cms.team.map((member, idx) => (
            <motion.article
              key={member.id}
              style={{ y: idx === 1 ? parallaxY : undefined }}
              className="rounded-3xl border border-[#C59B6D]/35 bg-white/90 p-5 shadow-sm"
            >
              <CurtainReveal delay={idx * 0.1} className="aspect-[4/3] w-full rounded-2xl">
                <EditorialMedia
                  imageUrl={member.imageUrl}
                  alt={member.name}
                  variant={member.placeholderVariant}
                  caption={member.name}
                  showWatermark
                  className="h-full w-full"
                />
              </CurtainReveal>
              <div className="pt-5 px-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-[#C59B6D]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{member.experience}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl text-[#3A322F]">{member.name}</h3>
                <p className="font-editorial italic text-base text-[#A67E52]">{member.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#6E635E]">{member.bio}</p>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Bottom Navigation CTAs */}
        <div className="mt-20 rounded-3xl border border-[#C59B6D]/45 bg-gradient-to-r from-[#3A322F] via-[#2D2623] to-[#3A322F] p-8 sm:p-12 text-center text-[#FAF7F2]">
          <h3 className="font-display text-2xl sm:text-4xl">
            Sẵn Sàng Đồng Hành Cùng Ngày Trọng Đại Của Gia Đình Bạn
          </h3>
          <p className="mt-3 font-editorial italic text-xl text-[#DFC29D] max-w-2xl mx-auto">
            Mời bạn khám phá những không gian thực tế Vui Hiền đã kiến tạo hoặc đặt lịch để đội ngũ đến khảo sát trực tiếp mặt bằng.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link href="/thu-vien">
              <MagneticButton className="px-7 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em]">
                Xem công trình thực tế
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </Link>
            <Link href="/lien-he">
              <MagneticButton
                variant="outline"
                className="px-7 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.14em]"
              >
                <CalendarCheck className="h-4 w-4 text-[#DFC29D]" />
                Đặt lịch khảo sát
              </MagneticButton>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

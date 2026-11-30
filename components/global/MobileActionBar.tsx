import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Mail, MessageSquareText, Phone } from "lucide-react";
import { CONTACT, telHref } from "@/data/contact";

/** Fixed bar on phones so calling, emailing or enquiring is always one tap away. */
async function MobileActionBar() {
    const t = await getTranslations('Site.mobile');
    // each segment runs to the bottom edge; its content sits above the iPhone home indicator
    const cls = "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 pb-[env(safe-area-inset-bottom)] text-[0.8125rem] font-medium transition-colors duration-100";

    return (
        <div data-action-bar className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper lg:hidden">
            <div className="flex">
                <a href={telHref} className={`${cls} active:bg-tint`}><Phone size={20} strokeWidth={1.5} aria-hidden />{t('call')}</a>
                <a href={`mailto:${CONTACT.email}`} className={`${cls} border-x border-rule active:bg-tint`}><Mail size={20} strokeWidth={1.5} aria-hidden />{t('email')}</a>
                <Link href="/contact#enquire" className={`${cls} bg-brand text-white active:bg-brand-hover`}><MessageSquareText size={20} strokeWidth={1.5} aria-hidden />{t('enquire')}</Link>
            </div>
        </div>
    );
}

export default MobileActionBar;

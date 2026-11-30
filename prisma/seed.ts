import 'dotenv/config'
import { PrismaClient } from '../app/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

// ─── Departments

const DEPARTMENT_SEEDS = [
    { slug: 'intellectual-property', order: 0, nameEn: 'Intellectual Property',      nameTh: 'ทรัพย์สินทางปัญญา',                         nameCn: '知识产权' },
    { slug: 'immigration',           order: 1, nameEn: 'Immigration & Work Permits',  nameTh: 'การตรวจคนเข้าเมืองและใบอนุญาตทำงาน',         nameCn: '移民与工作许可' },
    { slug: 'corporate',             order: 2, nameEn: 'Corporate & M&A',             nameTh: 'กฎหมายบริษัทและการควบรวมกิจการ',             nameCn: '公司法与并购' },
    { slug: 'litigation',            order: 3, nameEn: 'Litigation & Disputes',       nameTh: 'การดำเนินคดีและการระงับข้อพิพาท',             nameCn: '诉讼与争议解决' },
    { slug: 'employment',            order: 4, nameEn: 'Employment & Labour Law',     nameTh: 'กฎหมายแรงงานและการจ้างงาน',                 nameCn: '劳动与雇佣法' },
    { slug: 'data-privacy',          order: 5, nameEn: 'Data Privacy & PDPA',         nameTh: 'ความเป็นส่วนตัวของข้อมูลและ PDPA',           nameCn: '数据隐私与 PDPA' },
    { slug: 'taxation',              order: 6, nameEn: 'Taxation',                    nameTh: 'ภาษีอากร',                                   nameCn: '税务' },
    { slug: 'real-estate',           order: 7, nameEn: 'Real Estate & Property',      nameTh: 'อสังหาริมทรัพย์และทรัพย์สิน',               nameCn: '房地产与不动产' },
    { slug: 'banking-finance',       order: 8, nameEn: 'Banking & Finance',           nameTh: 'การธนาคารและการเงิน',                        nameCn: '银行与金融' },
    { slug: 'boi',                   order: 9, nameEn: 'BOI & Investment Promotion',  nameTh: 'BOI และการส่งเสริมการลงทุน',                 nameCn: 'BOI 与投资促进' },
]

// ─── Attorneys

const ATTORNEY_SEEDS = [
    {
        slug: 'dej-udom-krairit',
        order: 0, // founder always first
        email: 'dej-udom@dejudom.com',
        phone: '+66 2 233 0055',
        imageUrl: null,
        isActive: true,
        fullNameEn: 'Prof. Dej-Udom Krairit',
        fullNameTh: 'ศาสตราจารย์พิเศษเดชอุดม ไกรฤทธิ์',
        fullNameCn: 'Dej-Udom Krairit 教授',
        titleEn: 'Founder and CEO',
        titleTh: 'ผู้ก่อตั้งและประธานเจ้าหน้าที่บริหาร',
        titleCn: '创始人兼首席执行官',
        biographyEn: 'Prof. Dej-Udom Krairit founded Dej-Udom & Associates in Bangkok in 1986 and is its Founder and CEO.',
        biographyTh: 'ศาสตราจารย์พิเศษเดชอุดม ไกรฤทธิ์ ก่อตั้งเดชอุดม แอนด์ แอสโซซิเอทส์ ในกรุงเทพฯ เมื่อ พ.ศ. 2529 และเป็นผู้ก่อตั้งและประธานเจ้าหน้าที่บริหาร',
        biographyCn: 'Dej-Udom Krairit 教授于1986年在曼谷创立 Dej-Udom & Associates，现为创始人兼首席执行官。',
        education: ['LL.B., Thammasat University'],
        departmentIds: [] as string[],
    },
]

// ─── Main

async function main() {
    console.log('Seeding departments...')
    for (const { slug, ...rest } of DEPARTMENT_SEEDS) {
        await prisma.department.upsert({
            where: { slug },
            update: rest,
            create: { slug, ...rest },
        })
    }
    // build slug → id map from actual DB values
    const deptMap = Object.fromEntries(
        (await prisma.department.findMany({ select: { id: true, slug: true } }))
            .map(d => [d.slug, d.id])
    )

    console.log('Seeding attorneys...')
    for (const { departmentIds, ...atty } of ATTORNEY_SEEDS) {
        const { id: attorneyId } = await prisma.attorney.upsert({
            where: { slug: atty.slug },
            update: atty,
            create: atty,
            select: { id: true },
        })
        await prisma.attorneyDepartment.deleteMany({ where: { attorneyId } })
        await prisma.attorneyDepartment.createMany({
            data: departmentIds.map(slug => ({ attorneyId, departmentId: deptMap[slug] })),
        })
    }

    console.log('Done.')
}

main()
    .catch(e => { console.error(e); process.exit(1) })
    .finally(() => prisma.$disconnect())

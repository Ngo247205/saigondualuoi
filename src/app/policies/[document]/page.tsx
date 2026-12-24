import Link from "next/link";
import { notFound } from "next/navigation";
import { Brand } from "@/components/brand";
import { PolicyLinks } from "@/components/layout/social-header";

const policies:Record<string,{title:string;intro:string;sections:{title:string;body:string}[]}>= {
  terms:{title:"Điều khoản sử dụng",intro:"Những nguyên tắc để cùng xây dựng một không gian giao lưu có trách nhiệm trên saigondualuoi.",sections:[
    {title:"Tài khoản và thông tin đăng nhập",body:"Bạn chịu trách nhiệm bảo vệ thông tin đăng nhập, cung cấp thông tin tài khoản chính xác và không sử dụng danh tính của người khác để gây hiểu lầm. Không chia sẻ mã OTP hoặc sử dụng tài khoản để quấy rối người khác."},
    {title:"Nội dung bạn chia sẻ",body:"Chỉ đăng nội dung bạn có quyền sử dụng. Việc chia sẻ lên saigondualuoi không có nghĩa bạn được sử dụng trái phép hình ảnh, nhạc hoặc dữ liệu của người khác. Bạn có thể sửa hoặc xóa bài của mình trong các chức năng được hỗ trợ."},
    {title:"Sử dụng dịch vụ có trách nhiệm",body:"Không phát tán mã độc, thu thập dữ liệu trái phép, gửi thư rác, gian lận hoặc tìm cách vượt qua kiểm soát truy cập. Tôn trọng quyền riêng tư và lựa chọn không tương tác của người khác."},
    {title:"Tính năng đang thử nghiệm",body:"saigondualuoi hiện là sản phẩm thử nghiệm. Tính năng có thể thay đổi hoặc chưa sẵn sàng. Trong bản xem thử, nhân vật và tương tác là dữ liệu mẫu; tin nhắn không được gửi đến người thật."},
    {title:"Trước khi phát hành chính thức",body:"Bản điều khoản này là dự thảo sản phẩm. Thông tin đơn vị vận hành, liên hệ hỗ trợ, quy trình khiếu nại và điều kiện sử dụng chính thức cần được hoàn thiện trước khi mở đăng ký công khai."},
  ]},
  privacy:{title:"Chính sách quyền riêng tư",intro:"Hiểu thông tin được sử dụng ở đâu và cách bạn kiểm soát những gì mình chia sẻ.",sections:[
    {title:"Trong bản xem thử",body:"Bài viết, hồ sơ, trò chuyện mẫu, lựa chọn riêng tư, game đã lưu và bài nhạc yêu thích được lưu trong trình duyệt của bạn. Các thay đổi này không tạo tài khoản thật. Có thể dùng nút Đặt lại cho dữ liệu demo; xóa dữ liệu trang trong trình duyệt để xóa các lựa chọn đã lưu khác."},
    {title:"Khi kết nối dịch vụ tài khoản",body:"Phiên bản có backend sử dụng Supabase cho xác thực, hồ sơ, bài viết, tệp và trò chuyện. Email, số điện thoại và nội dung bạn gửi được xử lý theo chức năng đã bật. Google và SMS yêu cầu dịch vụ xác thực tương ứng được cấu hình."},
    {title:"Quyền hiển thị và tin nhắn",body:"Bạn chọn công khai, bạn bè hoặc chỉ mình tôi cho bài viết. Quyền mặc định áp dụng cho bài mới; đổi mặc định không thay đổi bài cũ. Cài đặt tin nhắn riêng có thể giới hạn người gửi; hội thoại nhóm được quản lý theo thành viên."},
    {title:"Liên kết âm nhạc và nền tảng ngoài",body:"Khu âm nhạc cho phép tìm trên Spotify, YouTube, SoundCloud hoặc mở trình phát nhúng bằng liên kết. Trình phát bên ngoài chỉ được tải khi bạn chủ động mở; khi đó trình duyệt kết nối với nhà cung cấp và việc phát nhạc tuân theo chính sách của họ. Ứng dụng không đăng nhập thay bạn hoặc đọc thư viện nhạc cá nhân."},
    {title:"Minh bạch trước khi phát hành",body:"Đây là chính sách dự thảo. Danh tính đơn vị quản lý dữ liệu, thời hạn lưu, quy trình yêu cầu xóa hoặc xuất dữ liệu và kênh liên hệ cần được công bố trước khi tiếp nhận tài khoản công khai."},
  ]},
  cookies:{title:"Chính sách cookie và lưu trữ trình duyệt",intro:"Thông tin về phiên đăng nhập và những lựa chọn được giữ trên thiết bị.",sections:[
    {title:"Phiên đăng nhập",body:"Khi dịch vụ tài khoản được kết nối, Supabase dùng cookie để duy trì phiên xác thực. Bản demo không tạo phiên tài khoản thật."},
    {title:"Lưu trữ trên thiết bị",body:"Ứng dụng dùng localStorage để giữ giao diện sáng/tối, dữ liệu demo, quyền riêng tư demo, danh sách chặn mẫu, giỏ hàng demo và liên kết nhạc đã lưu. Những lựa chọn này không phải đơn hàng hoặc tài khoản thật."},
    {title:"Nội dung của bên thứ ba",body:"Spotify, SoundCloud hoặc YouTube chỉ được nhúng sau khi bạn chọn mở một liên kết. Trình phát có thể sử dụng cookie và công nghệ lưu trữ theo chính sách của nhà cung cấp. Bạn có thể đóng trình phát hoặc mở nội dung trực tiếp trên nền tảng đó."},
    {title:"Xóa dữ liệu",body:"Bạn có thể xóa dữ liệu trang trong cài đặt trình duyệt để xóa các lựa chọn đã lưu. Việc này có thể đặt lại giỏ hàng, giao diện và các nội dung demo. Chính sách này là bản dự thảo cần hoàn thiện trước khi phát hành công khai."},
  ]},
  community:{title:"Tiêu chuẩn cộng đồng",intro:"Một cộng đồng thú vị bắt đầu từ cách chúng ta đối xử với nhau.",sections:[
    {title:"Tôn trọng mọi người",body:"Không quấy rối, đe dọa, miệt thị hoặc kích động thù ghét. Có thể bất đồng ý kiến nhưng không công kích nhân phẩm hoặc tổ chức tấn công người khác."},
    {title:"Bảo vệ thông tin cá nhân",body:"Không công khai địa chỉ, số điện thoại, giấy tờ, nội dung trò chuyện riêng hoặc hình ảnh nhạy cảm của người khác khi chưa được phép. Tôn trọng lựa chọn chặn và giới hạn tương tác."},
    {title:"Chia sẻ trung thực",body:"Không mạo danh, lừa đảo, phát tán liên kết độc hại hoặc spam. Đưa ngữ cảnh rõ ràng cho thông tin dễ gây hiểu nhầm và tôn trọng quyền của tác giả."},
    {title:"Nội dung và trò chơi phù hợp",body:"Không sử dụng saigondualuoi để phổ biến nội dung bóc lột, hướng dẫn hành vi nguy hiểm hoặc tổ chức hoạt động trái pháp luật. Các game hiện có phục vụ giải trí cục bộ, không có đặt cược hoặc phần thưởng tiền thật."},
    {title:"Báo cáo và xử lý",body:"Trong phiên bản kết nối, bạn có thể báo cáo bài viết hoặc tài khoản qua chức năng báo cáo. Công cụ hiện hỗ trợ tiếp nhận và xem báo cáo; quy trình xử lý, phản hồi và khiếu nại đầy đủ chưa được mở trong bản thử nghiệm."},
  ]},
};
export default async function PolicyPage({params}:{params:Promise<{document:string}>}){
  const {document}=await params;const policy=policies[document];if(!policy)notFound();
  return <main className="policy-page"><div className="flex items-center justify-between gap-4"><Link href="/login"><Brand/></Link><Link className="text-sm text-primary" href="/login">Về saigondualuoi</Link></div><h1>{policy.title}</h1><p>{policy.intro}</p><div className="policy-draft"><p>Bản dự thảo cho sản phẩm thử nghiệm · Cập nhật 10/12/2026</p></div><nav className="flex flex-wrap gap-3 text-sm text-primary">{Object.entries(policies).map(([key,value])=><Link key={key} href={`/policies/${key}`}>{value.title}</Link>)}</nav>{policy.sections.map((section,index)=><section key={section.title}><h2>{index+1}. {section.title}</h2><p>{section.body}</p></section>)}<div className="mt-8 border-t"><PolicyLinks/></div></main>;
}

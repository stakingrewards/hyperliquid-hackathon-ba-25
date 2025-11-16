import FundableLogo from "../../../public/svgs/fundable_logo.svg";

import MenuSvg from "../../../public/svgs/sidebar_svg/menu.svg";
import DistributeSvg from "../../../public/svgs/sidebar_svg/activity.svg";
import HistorySvg from "../../../public/svgs/sidebar_svg/user.svg";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import Image from "next/image";
import Link from "next/link";

// Menu items.
const items = [
  {
    title: "Overview",
    url: "/dashboard",
    icon: MenuSvg,
    attribute: "dashboard",
  },
  {
    title: "Distribution",
    url: "/distribution",
    icon: DistributeSvg,
    attribute: "distribute",
  },
  {
    title: "History",
    url: "/history",
    icon: HistorySvg,
    attribute: "history",
  },
];

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar>
      <SidebarContent className="bg-[#151617] px-6">
        <SidebarGroup>
          <SidebarGroupLabel className="my-6 pr-">
            <Image
              src={FundableLogo}
              alt="logo"
              className="w-28 md:w-24 z-10"
              priority
            />
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="mt-6">
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className="py-6 hover:bg-fundable-violet"
                    onClick={() => setOpenMobile(false)}
                  >
                    <Link
                      href={item.url}
                      className="text-white hover:text-white focus:text-black"
                    >
                      <Image src={item.icon} alt={item.attribute} priority />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import useSWR from "swr";
import { Badge } from "@/components/ui/badge";
import {
  Boxes,
  Database,
  IterationCcw,
  Ligature,
  List,
  TrendingDownIcon,
  TrendingUp,
  TrendingUpIcon,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useThemeConfig } from "./active-theme";
import { useUser } from "@/contexts/user-context";
import Spinner from "./spinner";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function SectionCards() {
  const user = useUser();
  const router = useRouter();
  const { activeTheme } = useThemeConfig();

  const truncateText = (text: string, maxLength: number) => {
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  // ambil data criteria topsis dari api
  const {
    data: criteria,
    error: criteriaError,
    isLoading: criteriaLoading,
  } = useSWR("http://localhost:3000/api/ahp/criteria", fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });

  // ambil data alternative ahp dari api
  const {
    data: alternative,
    error: alternativeError,
    isLoading: alternativeLoading,
  } = useSWR("http://localhost:3000/api/ahp/alternative/all", fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });

  return (
    <div className="*:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-2 grid grid-cols-1 gap-4 px-2 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card lg:px-4">
      {user?.role === "Admin" && (
        <>
          {/* Card TOPSIS */}
          {/* <Card className="@container/card">
            <CardHeader className="relative">
              <CardDescription>Criteria</CardDescription>
              <CardTitle className="@[250px]/card:text-3xl text-xl font-semibold tabular-nums">
                {criteriaTopsis?.data?.length ?? 0}
              </CardTitle>
              <div className="absolute right-4 top-4">
                <List className="size-10" />
              </div>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 flex gap-2 font-medium">
                Total Criteria TOPSIS
              </div>
            </CardFooter>
          </Card>
          <Card className="@container/card">
            <CardHeader className="relative">
              <CardDescription>Alternative</CardDescription>
              <CardTitle className="@[250px]/card:text-3xl text-xl font-semibold tabular-nums">
                {resultsTopsis?.length ?? 0}
              </CardTitle>
              <div className="absolute right-4 top-4">
                <Ligature className="size-10" />
              </div>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 flex gap-2 font-medium">
                Total alternatives TOPSIS
              </div>
            </CardFooter>
          </Card> */}

          {/* Card chart criteria TOPSIS */}
          {/* <Card className="flex flex-col">
            <CardHeader>
              <CardTitle>BOBOT KRITERIA TOPSIS</CardTitle>
            </CardHeader>
            <CardContent className="h-60 pb-0">
              <ResponsiveContainer width="100%" height="100%">
                <ChartContainer
                  config={chartConfig}
                  className="mx-auto aspect-square max-h-[250px]"
                >
                  <PieChart>
                    <ChartTooltip cursor={false} content={CustomTooltip} />
                    <Pie
                      data={chartDataTopsis} // pakai criteria data
                      dataKey="weight"
                      nameKey="kriteria"
                    />
                  </PieChart>
                </ChartContainer>
              </ResponsiveContainer>
            </CardContent>
            <CardFooter className="flex flex-col gap-2 text-sm">
              <div className="font-medium">Chart Weight Criteria</div>
              <div className="flex flex-wrap gap-4">
                {chartDataTopsis.map((entry: any, index: any) => (
                  <div key={index} className="flex items-center gap-4">
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: entry.fill }}
                    ></span>
                    <span className="text-sm">
                      {entry.kriteria} : {entry.weight}
                    </span>
                  </div>
                ))}
              </div>
            </CardFooter>
          </Card> */}
        </>
      )}

      {/* AHP  */}
      {user?.role === "User1" && (
        <>
          <Card className="@container/card">
            <CardHeader className="relative">
              <CardDescription>Criteria</CardDescription>
              <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
                {criteria?.data?.length ?? 0}
              </CardTitle>
              <div className="absolute right-4 top-4">
                <List className="size-15" />
              </div>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 flex gap-2 font-medium">
                Total Criteria
              </div>
            </CardFooter>
          </Card>
          <Card className="@container/card">
            <CardHeader className="relative">
              <CardDescription>Alternative</CardDescription>
              <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
                {alternative?.length ?? 0}
              </CardTitle>
              <div className="absolute right-4 top-4">
                <Ligature className="size-15" />
              </div>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 flex gap-2 font-medium">
                Total Alternative
              </div>
            </CardFooter>
          </Card>
        </>
      )}
    </div>
  );
}

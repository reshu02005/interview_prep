import InterviewCard from '@/components/InterviewCard'
import { Button } from '@/components/ui/button'
import { getCurrentUser } from '@/lib/actions/auth.action'
import {
  getAllInterviews,
  getInterviewsWithFeedbackByUserId,
} from '@/lib/actions/general.action'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

const page = async () => {
  const user = await getCurrentUser();
  console.log(user?.id);
  const [userInterviews, allInterviews] = await Promise.all([
    getInterviewsWithFeedbackByUserId(user?.id!),
    getAllInterviews(),
  ]);

  const hasPastInterviews = (userInterviews?.length ?? 0) > 0;
  const hasUpcomingInterviews = (allInterviews?.length ?? 0) > 0;
  return (
    <>
    <section className="card-cta">
        <div className="flex flex-col gap-6 max-w-lg">
          <h2>Get Interview-Ready with AI-Powered Practice & Feedback</h2>
          <p className="text-lg">
            Practice real interview questions & get instant feedback
          </p>

          <Button asChild className="btn-primary max-sm:w-full">
            <Link href="/interview">Start an Interview</Link>
          </Button>
        </div>

        <Image
          src="/robot.png"
          alt="robo-dude"
          width={400}
          height={400}
          className="max-sm:hidden"
        />
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <h2>Your Interviews</h2>

        <div className="interviews-section">
            {
            hasPastInterviews ? (
              userInterviews?.map((interview) => (
                <InterviewCard
                  {...interview}
                  key={interview.id}
                  currentUserId={user?.id}
                  showCheckFeedbackOnly
                />
              ))) : 
              (
              <p>You haven&apos;t taken any interviews yet.</p> 
            )}
        </div>
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <h2>Take Interviews</h2>

        <div className="interviews-section">
            {
            hasUpcomingInterviews ? (
              allInterviews?.map((interview) => (
                <InterviewCard
                  {...interview}
                  key={interview.id}
                  currentUserId={user?.id}
                />
              ))) : 
              (
              <p>There are no new interviews available.</p> 
            )}
        </div>
      </section>

    </>
  )
}

export default page

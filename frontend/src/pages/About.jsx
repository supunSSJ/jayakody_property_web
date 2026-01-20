import { Building2, Users, Award, Target, Heart, Globe } from 'lucide-react'

const About = () => {
  const values = [
    {
      icon: <Heart className="w-8 h-8" />,
      title: 'Customer First',
      description: 'We prioritize our clients\' needs and satisfaction above all else.'
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: 'Excellence',
      description: 'We strive for excellence in every transaction and service we provide.'
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: 'Integrity',
      description: 'Honest, transparent, and ethical practices in all our dealings.'
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: 'Innovation',
      description: 'Embracing modern technology to serve our clients better.'
    }
  ]

  const stats = [
    { label: 'Years of Experience', value: '10+', icon: <Building2 className="w-6 h-6" /> },
    { label: 'Properties Sold', value: '500+', icon: <Building2 className="w-6 h-6" /> },
    { label: 'Happy Clients', value: '1000+', icon: <Users className="w-6 h-6" /> },
    { label: 'Cities Covered', value: '25+', icon: <Globe className="w-6 h-6" /> }
  ]

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              About Jayakody Property
            </h1>
            <p className="text-xl text-primary-100 max-w-3xl mx-auto">
              Your trusted partner in real estate for over a decade. We help you find your dream property or sell your assets with confidence.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-black mb-6">
                Our Story
              </h2>
              <div className="space-y-4 text-gray-700 leading-relaxed">
                <p>
                  Founded with a vision to transform the real estate industry in Sri Lanka, Jayakody Property has been serving clients across the island for over a decade. We started as a small family business with a commitment to honesty, integrity, and exceptional service.
                </p>
                <p>
                  Today, we have grown into one of the most trusted real estate agencies in the country, helping thousands of families and businesses find their perfect properties. Our team of experienced consultants, legal experts, and marketing professionals work together to provide end-to-end real estate solutions.
                </p>
                <p>
                  We believe that buying or selling property should be a smooth, transparent, and enjoyable experience. That's why we've built our reputation on trust, professionalism, and putting our clients first.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=800&fit=crop"
                  alt="Our Team"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/800x800?text=Our+Team'
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">
              Our Values
            </h2>
            <p className="text-xl text-gray-700 max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div
                key={index}
                className="bg-brand-cream p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="text-accent-500 mb-4">
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold text-black mb-2">
                  {value.title}
                </h3>
                <p className="text-gray-700">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-white mb-4 flex justify-center">
                  {stat.icon}
                </div>
                <div className="text-4xl font-bold text-brand-cream mb-2">
                  {stat.value}
                </div>
                <div className="text-primary-200">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <h3 className="text-2xl font-bold text-black mb-4">
                Our Mission
              </h3>
              <p className="text-gray-700 leading-relaxed">
                To provide exceptional real estate services that help our clients make informed decisions, whether they're buying, selling, or renting properties. We aim to be the most trusted and reliable real estate partner in Sri Lanka.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <h3 className="text-2xl font-bold text-black mb-4">
                Our Vision
              </h3>
              <p className="text-gray-700 leading-relaxed">
                To become the leading real estate agency in Sri Lanka, known for innovation, integrity, and exceptional customer service. We envision a future where property transactions are seamless, transparent, and accessible to everyone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary-600 to-primary-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Start Your Real Estate Journey?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Let us help you find your dream property or sell your assets with confidence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/listings"
              className="bg-accent-500 text-primary-900 px-8 py-3 rounded-lg hover:bg-accent-600 transition-colors font-semibold text-lg"
            >
              Browse Properties
            </a>
            <a
              href="/contact"
              className="bg-white text-primary-600 px-8 py-3 rounded-lg hover:bg-primary-50 transition-colors font-semibold text-lg"
            >
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About






